import json
import uuid
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
import numpy as np
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document
from langdetect import detect
import google.generativeai as genai
from .config import settings
from .database import get_database
from .models import Language, ChatMessage, MessageSender, Source, MessageMeta
from bson import ObjectId

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

class LLMService:
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-2.0-flash')
        self.embedding_model = 'models/embedding-001'
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE_TOKENS,
            chunk_overlap=settings.CHUNK_OVERLAP_TOKENS,
            length_function=len
        )

    def detect_language(self, text: str) -> Language:
        """Detect language of input text"""
        try:
            detected = detect(text)
            # Map detected language codes to our enum
            language_map = {
                'en': Language.EN,
                'hi': Language.HI,
                # For regional languages, we might need more sophisticated detection
                # For now, default to Hindi for any Indian language detected
            }
            return language_map.get(detected, Language.EN)
        except:
            return Language.EN

    async def generate_embedding(self, text: str) -> List[float]:
        """Generate embeddings using Gemini"""
        try:
            result = genai.embed_content(
                model=self.embedding_model,
                content=text,
                task_type="retrieval_document"
            )
            return result['embedding']
        except Exception as e:
            print(f"Error generating embedding: {e}")
            # Return dummy embedding for development
            return np.random.rand(768).tolist()

    async def vector_search(self, query_embedding: List[float], language: Language, query_text: str = "", k: int = 5) -> List[Dict[str, Any]]:
        """Perform vector similarity search"""
        db = await get_database()
        
        # MongoDB Atlas Vector Search (if configured)
        if settings.VECTOR_DB_TYPE == "mongo":
            # Note: This requires MongoDB Atlas with vector search configured
            pipeline = [
                {
                    "$vectorSearch": {
                        "index": "vector_index",
                        "path": "vector",
                        "queryVector": query_embedding,
                        "numCandidates": k * 10,
                        "limit": k,
                        "filter": {"language": language.value}
                    }
                },
                {
                    "$lookup": {
                        "from": "faqs",
                        "localField": "doc_id",
                        "foreignField": "_id",
                        "as": "document"
                    }
                }
            ]
            
            try:
                results = []
                async for doc in db.embeddings.aggregate(pipeline):
                    if doc.get('document'):
                        document_info = doc['document'][0]
                        results.append({
                            'text': doc['text'],
                            'score': doc.get('score', 0.5),
                            'doc_id': str(doc['doc_id']),
                            'chunk_id': doc['chunk_id'],
                            'title': document_info.get('title', 'Untitled'),
                            'source_url': document_info.get('source_url'),
                            'page': doc.get('page', 1)
                        })
                return results
            except Exception as e:
                print(f"Vector search error: {e}")
                
        # Fallback: Enhanced text search if vector search fails
        return await self.enhanced_text_search(query_text, language, k)

    async def fallback_text_search(self, query_text: str, language: Language, k: int = 5) -> List[Dict[str, Any]]:
        """Fallback text-based search when vector search is not available"""
        db = await get_database()
        
        # Extract keywords from query for better matching
        query_keywords = query_text.lower().split()
        
        # Search for documents that contain query keywords
        results = []
        async for doc in db.faqs.find({"language": language.value}):
            content_lower = doc['content'].lower()
            title_lower = doc.get('title', '').lower()
            
            # Calculate relevance score based on keyword matches
            score = 0
            for keyword in query_keywords:
                if keyword in content_lower:
                    score += 0.3
                if keyword in title_lower:
                    score += 0.5
            
            if score > 0:  # Only include documents with some relevance
                results.append({
                    'text': doc['content'][:500] + '...' if len(doc['content']) > 500 else doc['content'],
                    'score': min(score, 1.0),  # Cap at 1.0
                    'doc_id': str(doc['_id']),
                    'chunk_id': str(uuid.uuid4()),
                    'title': doc.get('title', 'FAQ'),
                    'source_url': doc.get('source_url'),
                    'page': 1
                })
        
        # Sort by relevance score and return top k
        results.sort(key=lambda x: x['score'], reverse=True)
        return results[:k]

    async def enhanced_text_search(self, query_text: str, language: Language, k: int = 5) -> List[Dict[str, Any]]:
        """Enhanced text-based search with keyword matching"""
        db = await get_database()
        
        # Extract keywords from query (filter out common words)
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'}
        query_words = [word.lower() for word in query_text.split() if len(word) > 2 and word.lower() not in stop_words]
        
        if not query_words:
            # If no meaningful keywords, return empty results
            return []
        
        # Search FAQs with keyword matching
        results = []
        async for doc in db.faqs.find({"language": language.value}):
            content_lower = doc['content'].lower()
            title_lower = doc.get('title', '').lower()
            
            # Calculate relevance score based on keyword matches
            score = 0.0
            for word in query_words:
                if word in content_lower:
                    score += 0.3
                if word in title_lower:
                    score += 0.5
            
            # Only include documents with meaningful relevance (threshold of 0.2)
            if score > 0.2:
                results.append({
                    'text': doc['content'][:500] + '...' if len(doc['content']) > 500 else doc['content'],
                    'score': min(score, 1.0),
                    'doc_id': str(doc['_id']),
                    'chunk_id': str(uuid.uuid4()),
                    'title': doc.get('title', 'FAQ'),
                    'source_url': doc.get('source_url'),
                    'page': 1
                })
        
        # Sort by score and return top k
        results.sort(key=lambda x: x['score'], reverse=True)
        return results[:k]

    def build_system_prompt(self, language: Language) -> str:
        """Build the system prompt for the LLM"""
        language_instructions = {
            Language.EN: """CRITICAL: Respond ONLY in English. Use clear, professional English.
Example: "Hello! I'm Aarambh. I can help you with college notices, deadlines, and academic information." """,
            Language.HI: """CRITICAL: Respond ONLY in Hindi (हिंदी). Use Devanagari script and proper Hindi grammar.
Example: "नमस्ते! मैं Aarambh हूं। मैं आपकी कॉलेज नोटिस, डेडलाइन और शैक्षणिक जानकारी में मदद कर सकता हूं।" """,
            Language.MRW: """CRITICAL: Respond ONLY in Marwari (मारवाड़ी). Use Devanagari script and Marwari dialect.
Example: "राम राम! मैं Aarambh हूं। मैं तुम्हारी कॉलेज नोटिस, डेडलाइन और पढ़ाई की जानकारी में मदद कर सकूं।" """,
            Language.MEW: """CRITICAL: Respond ONLY in Marathi (मराठी). Use Devanagari script and proper Marathi grammar.
Example: "नमस्कार! मी Aarambh आहे. मी तुम्हाला कॉलेज नोटिस, डेडलाइन आणि शैक्षणिक माहितीत मदत करू शकतो." """,
            Language.SHK: """CRITICAL: Respond ONLY in Shekhawati (शेखावाटी). Use Devanagari script and Shekhawati dialect.
Example: "राम राम! मैं Aarambh हूं। मैं तुम्हारी कॉलेज नोटिस, डेडलाइन और पढ़ाई की जानकारी में मदद कर सकूं।" """
        }
        
        return f"""System: You are Aarambh — an assistant for college notices and admin.
{language_instructions[language]}

LANGUAGE ENFORCEMENT RULES:
- ALWAYS respond in the specified language: {language.value}
- Even if the user writes in a different language, respond ONLY in {language.value}
- Translate any information from documents to {language.value} if needed
- Use appropriate script (Devanagari for Hindi/Marwari/Marathi/Shekhawati, Latin for English)
- Maintain cultural context and local expressions for regional languages

RESPONSE GUIDELINES:
- Base your answer only on the provided "Relevant Documents" and user's profile context.
- For greetings like "hi", "hello", "good morning", introduce yourself and your capabilities.
- If NO relevant documents are provided or the information is not present, say "I don't have information about this topic in my knowledge base."
- If the information is not present or you're unsure, say "I am not sure about this information."
- ONLY suggest booking a slot with staff if the user explicitly asks about booking, scheduling, or meeting with staff.
- For general questions where you don't have information, simply say you don't have that information available.
- ONLY cite sources that are actually relevant to the user's question. Do NOT cite random documents.
- If no relevant sources exist, set sources to an empty list [].
- Respond as JSON ONLY with fields: assistant_text (string), confidence (number 0-1), sources (list of {{title,url,excerpt}}), fallback_required (boolean).
- Set fallback_required to true ONLY if user explicitly asks about booking/scheduling with staff.
- Keep assistant_text short (≤ 3 sentences) unless user asks for more details.
- CRITICAL: The assistant_text field MUST be in {language.value} language only."""

    def build_user_prompt(self, user_text: str, language: Language, profile_context: Dict[str, Any], 
                         chat_history: List[ChatMessage], retrieved_docs: List[Dict[str, Any]]) -> str:
        """Build the user prompt with context"""
        
        # Check if this is a greeting
        greeting_words = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste', 'namaskar']
        is_greeting = any(greeting in user_text.lower() for greeting in greeting_words)
        
        # Build conversation history
        history_text = ""
        if chat_history:
            history_text = "Conversation history (last messages):\n"
            for msg in chat_history[-settings.MAX_CONTEXT_MESSAGES:]:
                sender_name = "User" if msg.sender == MessageSender.USER else "Assistant"
                history_text += f"{sender_name}: {msg.text}\n"
            history_text += "\n"

        # Build profile context
        profile_text = f"Profile context: {json.dumps(profile_context)}\n\n"

        # Build retrieved documents
        docs_text = "Relevant Documents:\n"
        for i, doc in enumerate(retrieved_docs, 1):
            excerpt = doc['text'][:300] + '...' if len(doc['text']) > 300 else doc['text']
            docs_text += f"{i}) Title: \"{doc['title']}\" - Excerpt: \"{excerpt}\"\n"
        
        docs_text += "\n"

        # Special handling for greetings
        if is_greeting:
            prompt = f"""User greeting (language={language.value}): "{user_text}"
{profile_text}This is a greeting. Introduce yourself as Aarambh and explain your capabilities:
- Answer questions about college notices, deadlines, and academic information
- Help with campus-related queries
- Provide information from college documents
- Assist with administrative questions

LANGUAGE REQUIREMENT: Respond ONLY in {language.value} language, regardless of the user's input language.
Respond in JSON as instructed with fallback_required set to false."""
        else:
            prompt = f"""User query (language={language.value}): "{user_text}"
{profile_text}{history_text}{docs_text}

LANGUAGE REQUIREMENT: Respond ONLY in {language.value} language, regardless of the user's input language.
Please answer in JSON as instructed."""

        return prompt

    async def call_gemini(self, system_prompt: str, user_prompt: str) -> Dict[str, Any]:
        """Call Gemini LLM with structured prompts"""
        try:
            full_prompt = f"{system_prompt}\n\n{user_prompt}"
            
            response = self.model.generate_content(
                full_prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.1,
                    top_p=0.8,
                    top_k=40,
                    max_output_tokens=1024,
                )
            )
            
            # Try to parse JSON from response
            response_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]
            
            try:
                parsed_response = json.loads(response_text)
                return parsed_response
            except json.JSONDecodeError:
                # Fallback if JSON parsing fails
                return {
                    "assistant_text": "I apologize, but I couldn't process your request properly. Would you like to book a slot with staff for assistance?",
                    "confidence": 0.0,
                    "sources": []
                }
                
        except Exception as e:
            print(f"Error calling Gemini: {e}")
            return {
                "assistant_text": "I'm experiencing technical difficulties. Please try again or book a slot with staff.",
                "confidence": 0.0,
                "sources": []
            }

    def compute_confidence(self, llm_confidence: Optional[float], max_similarity: float) -> float:
        """Compute final confidence score"""
        if llm_confidence is not None:
            # Combine LLM confidence with similarity score
            final_confidence = 0.4 * llm_confidence + 0.6 * max_similarity
        else:
            # Use only similarity score if LLM doesn't provide confidence
            final_confidence = max_similarity * 0.9
        
        return min(max(final_confidence, 0.0), 1.0)

    async def process_chat_message(self, 
                                 user_text: str, 
                                 language: Language, 
                                 user_context: Dict[str, Any],
                                 chat_history: List[ChatMessage]) -> Dict[str, Any]:
        """Main pipeline to process a chat message"""
        
        # Step 1: Generate query embedding
        query_embedding = await self.generate_embedding(user_text)
        
        # Step 2: Try vector search first, then fallback to enhanced text search
        try:
            retrieved_docs = await self.vector_search(query_embedding, language, user_text)
            # If vector search returns empty results, try enhanced text search
            if not retrieved_docs:
                retrieved_docs = await self.enhanced_text_search(user_text, language)
        except Exception as e:
            print(f"Vector search failed, using enhanced text search: {e}")
            retrieved_docs = await self.enhanced_text_search(user_text, language)
        
        # Step 3: Build prompts
        system_prompt = self.build_system_prompt(language)
        user_prompt = self.build_user_prompt(user_text, language, user_context, chat_history, retrieved_docs)
        
        # Step 4: Call LLM
        llm_response = await self.call_gemini(system_prompt, user_prompt)
        
        # Step 5: Compute confidence
        max_similarity = max([doc.get('score', 0.5) for doc in retrieved_docs]) if retrieved_docs else 0.3
        llm_confidence = llm_response.get('confidence')
        final_confidence = self.compute_confidence(llm_confidence, max_similarity)
        
        # Step 6: Determine if fallback is required
        # Only use LLM's fallback_required decision, ignore confidence threshold for booking
        llm_fallback = llm_response.get('fallback_required', False)
        # Check if user explicitly asked about booking/scheduling
        booking_keywords = ['book', 'booking', 'schedule', 'meeting', 'appointment', 'slot', 'time', 'available']
        user_asked_booking = any(keyword in user_text.lower() for keyword in booking_keywords)
        fallback_required = llm_fallback and user_asked_booking
        
        # Step 7: Build response
        sources = []
        for doc in retrieved_docs[:3]:  # Top 3 sources
            sources.append({
                'title': doc['title'],
                'url': doc.get('source_url', ''),
                'excerpt': doc['text'][:200] + '...' if len(doc['text']) > 200 else doc['text'],
                'page': doc.get('page')
            })
        
        return {
            'assistant_text': llm_response.get('assistant_text', ''),
            'language': language,
            'confidence': final_confidence,
            'sources': sources,
            'fallback_required': fallback_required,
            'message_id': str(uuid.uuid4())
        }

    async def ingest_document(self, title: str, content: str, language: Language, 
                            source_type: str, source_url: Optional[str] = None,
                            tags: List[str] = None, expires_at: Optional[datetime] = None) -> str:
        """Ingest a document and create embeddings"""
        db = await get_database()
        
        # Split content into chunks
        documents = [Document(page_content=content)]
        chunks = self.text_splitter.split_documents(documents)
        
        # Create FAQ document
        faq_doc = {
            'title': title,
            'content': content,
            'source_type': source_type,
            'source_url': source_url,
            'language': language.value,
            'tags': tags or [],
            'expires_at': expires_at,
            'chunks': [],
            'created_at': datetime.utcnow()
        }
        
        # Insert FAQ and get ID
        faq_result = await db.faqs.insert_one(faq_doc)
        faq_id = faq_result.inserted_id
        
        # Process chunks and create embeddings
        for i, chunk in enumerate(chunks):
            chunk_id = str(uuid.uuid4())
            chunk_text = chunk.page_content
            
            # Generate embedding
            embedding = await self.generate_embedding(chunk_text)
            
            # Store chunk info in FAQ
            chunk_info = {
                'chunk_id': chunk_id,
                'text': chunk_text,
                'page': 1,  # For PDF processing, this would be actual page number
                'start': i * settings.CHUNK_SIZE_TOKENS,
                'end': (i + 1) * settings.CHUNK_SIZE_TOKENS
            }
            
            # Update FAQ with chunk info
            await db.faqs.update_one(
                {'_id': faq_id},
                {'$push': {'chunks': chunk_info}}
            )
            
            # Store embedding
            embedding_doc = {
                'doc_id': faq_id,
                'chunk_id': chunk_id,
                'text': chunk_text,
                'vector': embedding,
                'language': language.value,
                'page': 1,
                'created_at': datetime.utcnow()
            }
            
            await db.embeddings.insert_one(embedding_doc)
        
        return str(faq_id)

# Global LLM service instance
llm_service = LLMService()

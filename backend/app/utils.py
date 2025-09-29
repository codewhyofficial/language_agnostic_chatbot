"""
Utility functions for the backend
"""
from typing import Dict, Any, List
from bson import ObjectId
from .models import Language

def convert_mongo_document(doc: Dict[str, Any]) -> Dict[str, Any]:
    """
    Convert MongoDB document with ObjectId to dict with string IDs
    This handles the conversion recursively for nested documents
    """
    if not doc:
        return doc
        
    # Convert the document
    converted = {}
    for key, value in doc.items():
        if isinstance(value, ObjectId):
            converted[key] = str(value)
        elif isinstance(value, dict):
            converted[key] = convert_mongo_document(value)
        elif isinstance(value, list):
            converted[key] = [
                convert_mongo_document(item) if isinstance(item, dict) else 
                str(item) if isinstance(item, ObjectId) else item
                for item in value
            ]
        else:
            converted[key] = value
    
    return converted

def convert_mongo_list(docs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Convert a list of MongoDB documents"""
    return [convert_mongo_document(doc) for doc in docs]

def safe_language_conversion(language_strings: List[str]) -> List[Language]:
    """
    Safely convert language strings to Language enum, filtering out invalid values.
    This prevents ValueError when database contains invalid language values.
    """
    valid_languages = []
    for lang_str in language_strings:
        try:
            # Check if the string is a valid Language enum value
            if lang_str in [l.value for l in Language]:
                valid_languages.append(Language(lang_str))
        except (ValueError, TypeError):
            # Skip invalid language values
            continue
    return valid_languages

def safe_single_language_conversion(language_string: str) -> Language:
    """
    Safely convert a single language string to Language enum.
    Returns Language.EN as default if invalid.
    """
    try:
        if language_string in [l.value for l in Language]:
            return Language(language_string)
    except (ValueError, TypeError):
        pass
    # Return default language if invalid
    return Language.EN

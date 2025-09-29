#!/usr/bin/env python3
"""
Setup script to create a cron job for cleaning up expired documents.
This script creates a cron job that runs daily at 2 AM.
"""

import os
import subprocess
import sys
from pathlib import Path

def setup_cron_job():
    """Setup cron job for expired document cleanup"""
    
    # Get the absolute path to the cleanup script
    script_path = Path(__file__).parent / "cleanup_expired_docs.py"
    python_path = sys.executable
    
    # Create the cron job command
    cron_command = f"0 2 * * * cd {script_path.parent} && {python_path} {script_path} >> /var/log/expired_docs_cleanup.log 2>&1"
    
    # Add the cron job
    try:
        # Read current crontab
        result = subprocess.run(['crontab', '-l'], capture_output=True, text=True)
        current_crontab = result.stdout if result.returncode == 0 else ""
        
        # Check if our job already exists
        if "cleanup_expired_docs.py" in current_crontab:
            print("Cron job already exists")
            return
        
        # Add our job
        new_crontab = current_crontab + "\n" + cron_command + "\n"
        
        # Write new crontab
        process = subprocess.Popen(['crontab', '-'], stdin=subprocess.PIPE, text=True)
        process.communicate(input=new_crontab)
        
        if process.returncode == 0:
            print("Cron job added successfully")
            print(f"Command: {cron_command}")
        else:
            print("Failed to add cron job")
            
    except Exception as e:
        print(f"Error setting up cron job: {e}")
        print("Please manually add the following to your crontab:")
        print(cron_command)

def remove_cron_job():
    """Remove the cron job"""
    try:
        # Read current crontab
        result = subprocess.run(['crontab', '-l'], capture_output=True, text=True)
        if result.returncode != 0:
            print("No crontab found")
            return
        
        current_crontab = result.stdout
        
        # Remove our job
        lines = current_crontab.split('\n')
        filtered_lines = [line for line in lines if "cleanup_expired_docs.py" not in line]
        
        if len(filtered_lines) == len(lines):
            print("Cron job not found")
            return
        
        # Write updated crontab
        new_crontab = '\n'.join(filtered_lines)
        process = subprocess.Popen(['crontab', '-'], stdin=subprocess.PIPE, text=True)
        process.communicate(input=new_crontab)
        
        if process.returncode == 0:
            print("Cron job removed successfully")
        else:
            print("Failed to remove cron job")
            
    except Exception as e:
        print(f"Error removing cron job: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "remove":
        remove_cron_job()
    else:
        setup_cron_job()

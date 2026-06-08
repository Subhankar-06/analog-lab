import json
import os
import re

logs_dir = r"C:\Users\mroy2\.gemini\antigravity\brain\24421f9f-ac8f-469f-9cd0-4285157740c9\.system_generated\logs"
transcript_path = os.path.join(logs_dir, "transcript.jsonl")
output_path = r"C:\Users\mroy2\.gemini\antigravity\scratch\analog-lab\conversation_history.md"

markdown_content = "# Analog Communication Lab - Complete Conversation History\n\n"
markdown_content += "This file contains the complete chronological record of user requests and assistant replies during this coding session.\n\n"

current_user_request = ""
current_assistant_response = ""

with open(transcript_path, "r", encoding="utf-8") as f:
    for line in f:
        if not line.strip():
            continue
        try:
            step = json.loads(line)
            source = step.get("source", "")
            type_ = step.get("type", "")
            content = step.get("content", "")
            
            # Format User Inputs
            if type_ == "USER_INPUT":
                # Clean up USER_REQUEST and metadata tags
                clean_content = content.replace("<USER_REQUEST>\n", "").replace("\n</USER_REQUEST>", "").strip()
                clean_content = re.sub(r"<USER_INFORMATION>[\s\S]*?</USER_INFORMATION>", "", clean_content)
                clean_content = re.sub(r"<ADDITIONAL_METADATA>[\s\S]*?</ADDITIONAL_METADATA>", "", clean_content)
                clean_content = clean_content.strip()
                
                if clean_content:
                    markdown_content += f"## 👤 User Request\n\n{clean_content}\n\n"
                
            # Format Assistant Responses
            elif source == "MODEL" and type_ in ["PLANNER_RESPONSE", "FINAL_RESPONSE", "GENERIC"] and content:
                text = content.strip()
                # Exclude tool outputs or internal logs that look like "Created At:" or are JSON payloads
                if text and not text.startswith("Created At:") and not text.startswith("Completed At:") and not text.startswith("{"):
                    # Check if there is actual descriptive text
                    markdown_content += f"### 🤖 Assistant Reply\n\n{text}\n\n---\n\n"
        except Exception as e:
            continue

with open(output_path, "w", encoding="utf-8") as out:
    out.write(markdown_content)

print(f"Conversation history written successfully to {output_path}")

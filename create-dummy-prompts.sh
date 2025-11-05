#!/bin/bash

# Script to create dummy prompts via API

API_URL="http://localhost:4000/api/prompts"

echo "Creating dummy prompts..."

# Prompt 1: Email Summarizer
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Email Summarizer",
    "description": "Summarizes long emails into concise bullet points",
    "content": {
      "template": "Summarize the following email into 3-5 key bullet points:\n\nEmail Subject: {{subject}}\nEmail Content: {{content}}\n\nProvide a concise summary that captures the main points and any action items.",
      "variables": ["subject", "content"]
    }
  }' | jq -r '.id // "Created"' && echo " ✅ Email Summarizer"

# Prompt 2: Product Description Generator
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Product Description Generator",
    "description": "Creates marketing descriptions for products",
    "content": {
      "template": "Write a compelling product description for the following product:\n\nProduct Name: {{productName}}\nCategory: {{category}}\nKey Features: {{features}}\nTarget Audience: {{audience}}\n\nCreate a 2-3 paragraph description that highlights benefits and appeals to the target audience.",
      "variables": ["productName", "category", "features", "audience"]
    }
  }' | jq -r '.id // "Created"' && echo " ✅ Product Description Generator"

# Prompt 3: Code Review Assistant
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Code Review Assistant",
    "description": "Reviews code and provides feedback",
    "content": {
      "template": "Review the following code and provide feedback:\n\nLanguage: {{language}}\nCode:\n{{code}}\n\nPlease provide:\n1. Code quality assessment\n2. Potential bugs or issues\n3. Suggestions for improvement\n4. Best practices recommendations",
      "variables": ["language", "code"]
    }
  }' | jq -r '.id // "Created"' && echo " ✅ Code Review Assistant"

# Prompt 4: Meeting Notes Extractor
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Meeting Notes Extractor",
    "description": "Extracts action items and decisions from meeting notes",
    "content": {
      "template": "Analyze the following meeting notes and extract:\n\nMeeting Date: {{date}}\nParticipants: {{participants}}\nNotes: {{notes}}\n\nPlease provide:\n1. Key decisions made\n2. Action items (who, what, when)\n3. Follow-up tasks\n4. Important discussion points",
      "variables": ["date", "participants", "notes"]
    }
  }' | jq -r '.id // "Created"' && echo " ✅ Meeting Notes Extractor"

# Prompt 5: Social Media Post Generator
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Social Media Post Generator",
    "description": "Creates engaging social media posts",
    "content": {
      "template": "Create a {{platform}} post for the following content:\n\nTopic: {{topic}}\nKey Message: {{message}}\nTone: {{tone}}\nHashtags: {{hashtags}}\n\nMake it engaging, concise, and appropriate for {{platform}}.",
      "variables": ["platform", "topic", "message", "tone", "hashtags"]
    }
  }' | jq -r '.id // "Created"' && echo " ✅ Social Media Post Generator"

echo ""
echo "✅ All dummy prompts created!"
echo ""
echo "You can now see them in the frontend at http://localhost:3000/prompts"

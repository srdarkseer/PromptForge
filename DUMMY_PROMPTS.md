# Dummy Prompts for Testing

Use these examples when creating new prompts in PromptForge:

## 1. Email Summarizer

**Title:** Email Summarizer  
**Description:** Summarizes long emails into concise bullet points  
**Template:**

```
Summarize the following email into 3-5 key bullet points:

Email Subject: {{subject}}
Email Content: {{content}}

Provide a concise summary that captures the main points and any action items.
```

---

## 2. Product Description Generator

**Title:** Product Description Generator  
**Description:** Creates marketing descriptions for products  
**Template:**

```
Write a compelling product description for the following product:

Product Name: {{productName}}
Category: {{category}}
Key Features: {{features}}
Target Audience: {{audience}}

Create a 2-3 paragraph description that highlights benefits and appeals to the target audience.
```

---

## 3. Code Review Assistant

**Title:** Code Review Assistant  
**Description:** Reviews code and provides feedback  
**Template:**

```
Review the following code and provide feedback:

Language: {{language}}
Code:
{{code}}

Please provide:
1. Code quality assessment
2. Potential bugs or issues
3. Suggestions for improvement
4. Best practices recommendations
```

---

## 4. Meeting Notes Extractor

**Title:** Meeting Notes Extractor  
**Description:** Extracts action items and decisions from meeting notes  
**Template:**

```
Analyze the following meeting notes and extract:

Meeting Date: {{date}}
Participants: {{participants}}
Notes: {{notes}}

Please provide:
1. Key decisions made
2. Action items (who, what, when)
3. Follow-up tasks
4. Important discussion points
```

---

## 5. Social Media Post Generator

**Title:** Social Media Post Generator  
**Description:** Creates engaging social media posts  
**Template:**

```
Create a {{platform}} post for the following content:

Topic: {{topic}}
Key Message: {{message}}
Tone: {{tone}}
Hashtags: {{hashtags}}

Make it engaging, concise, and appropriate for {{platform}}.
```

---

## 6. Customer Support Response

**Title:** Customer Support Response Generator  
**Description:** Generates helpful customer support responses  
**Template:**

```
Craft a professional customer support response for:

Customer Issue: {{issue}}
Customer Name: {{customerName}}
Product/Service: {{product}}
Priority: {{priority}}

Provide a helpful, empathetic response that addresses the issue and offers solutions.
```

---

## 7. Blog Post Outline Generator

**Title:** Blog Post Outline Generator  
**Description:** Creates structured outlines for blog posts  
**Template:**

```
Create a detailed outline for a blog post about:

Topic: {{topic}}
Target Audience: {{audience}}
Word Count: {{wordCount}}
Key Points: {{keyPoints}}

Include:
- Introduction
- Main sections with subheadings
- Conclusion
- Call to action suggestions
```

---

## 8. API Documentation Generator

**Title:** API Documentation Generator  
**Description:** Generates API documentation from endpoint details  
**Template:**

```
Generate API documentation for:

Endpoint: {{method}} {{endpoint}}
Description: {{description}}
Parameters: {{parameters}}
Request Body: {{requestBody}}
Response Example: {{responseExample}}

Include:
- Endpoint description
- Parameter details
- Request/response examples
- Error codes
- Usage examples
```

---

## Quick Test Input Examples

When testing these prompts, use these sample inputs:

### For Email Summarizer:

```json
{
  "subject": "Q4 Planning Meeting - Action Items",
  "content": "Hi team, we discussed the Q4 goals and need to finalize our strategy. Please review the attached document and provide feedback by Friday. We also need to schedule follow-up meetings with the engineering team."
}
```

### For Product Description Generator:

```json
{
  "productName": "Smart Watch Pro",
  "category": "Wearable Technology",
  "features": "Health tracking, GPS, 7-day battery, Waterproof",
  "audience": "Fitness enthusiasts and tech-savvy professionals"
}
```

### For Code Review Assistant:

```json
{
  "language": "JavaScript",
  "code": "function calculateTotal(items) { return items.reduce((sum, item) => sum + item.price, 0); }"
}
```

---

## How to Use

1. Click "New Prompt" in the frontend
2. Copy the Title, Description, and Template from any example above
3. Paste them into the form
4. Click "Create Prompt"
5. Test it by entering the corresponding test input in the prompt detail page

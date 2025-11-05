# PromptForge Frontend

Next.js application with App Router for visual prompt engineering and testing.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Visual Prompt Builder**: Drag-and-drop interface for creating prompts using React Flow
- **Prompt Management**: Create, edit, version, and manage prompts
- **Test Execution**: Run prompts with different inputs and LLM providers
- **Results Dashboard**: View test results, metrics, and evaluations
- **Authentication**: Secure user authentication with NextAuth.js

## Tech Stack

- **Next.js 14** (App Router)
- **React Flow** - Visual prompt pipeline builder
- **DnD Kit** - Drag and drop functionality
- **Tailwind CSS** - Styling
- **Shadcn UI** - Component library
- **NextAuth.js** - Authentication
- **TypeScript** - Type safety

## Project Structure

```
frontend/
├── app/              # Next.js App Router pages
├── components/       # React components
│   ├── ui/          # Shadcn UI components
│   └── prompt-builder/  # Prompt builder components
├── lib/             # Utility functions and API client
└── types/           # TypeScript type definitions
```

## Development

### Running in Development Mode
```bash
npm run dev
```

### Building for Production
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```


# Contributing to PromptForge

Thank you for your interest in contributing to PromptForge! This document provides guidelines and instructions for contributing to the project.

## 🌟 Getting Started

1. **Fork the repository** on [GitHub](https://github.com/srdarkseer/PromptForge)
2. **Clone your fork**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/PromptForge.git
   cd PromptForge
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/srdarkseer/PromptForge.git
   ```
4. **Create a new branch**:
   ```bash
   git checkout -b feat/your-feature-name
   ```
5. **Make your changes**
6. **Commit using conventional commits** (see below)
7. **Push to your fork**:
   ```bash
   git push origin feat/your-feature-name
   ```
8. **Create a Pull Request** on GitHub

## 📝 Commit Conventions

This project uses [Conventional Commits](https://www.conventionalcommits.org/) to maintain a clear and consistent commit history. Format your commits as:

```
<type>: <subject>
```

### Commit Types:

- **`feat:`** - A new feature
- **`fix:`** - A bug fix
- **`docs:`** - Documentation changes
- **`style:`** - Code style changes (formatting, whitespace, etc.)
- **`refactor:`** - Code refactoring (no feature changes or bug fixes)
- **`test:`** - Adding or fixing tests
- **`chore:`** - Other changes (dependencies, build config, etc.)
- **`perf:`** - Performance improvements
- **`ci:`** - CI/CD changes

### Examples:

✅ **Good commits:**

- `feat: add user authentication with OAuth`
- `fix: resolve test run stuck in pending state`
- `docs: update README with architecture diagram`
- `refactor: simplify prompt builder component`
- `test: add unit tests for LLM providers`

❌ **Bad commits:**

- `update code`
- `fix bug`
- `changes`
- `WIP`

## 🏗️ Development Setup

### Prerequisites

- **Docker** and **Docker Compose** (recommended)
- **Node.js** 18+ (if running locally)
- **Python** 3.13+ (if running locally)
- **PostgreSQL** 15+ (if running locally)
- **Redis** 7+ (if running locally)

### Using Docker (Recommended)

1. **Clone the repository**:

   ```bash
   git clone https://github.com/srdarkseer/PromptForge.git
   cd PromptForge
   ```

2. **Set up environment variables**:

   - Copy `.env.example` files to `.env` (if they exist)
   - Add your API keys and configuration

3. **Start all services**:

   ```bash
   make docker-up
   ```

4. **Set up the database**:

   ```bash
   make setup-db
   ```

5. **Access the application**:
   - Frontend: http://localhost:3000
   - Node.js API: http://localhost:4000
   - Python API: http://localhost:8000

### Local Development (Without Docker)

If you prefer to run services locally:

1. **Install dependencies**:

   ```bash
   make install
   ```

2. **Start services in separate terminals**:

   ```bash
   # Terminal 1: Frontend
   make dev-frontend

   # Terminal 2: Node.js Backend
   make dev-backend

   # Terminal 3: Python Backend
   cd backend-python && source venv/bin/activate && uvicorn main:app --reload

   # Terminal 4: Celery Worker
   cd backend-python && source venv/bin/activate && celery -A app.celery_app worker --loglevel=info
   ```

## 📐 Code Style Guidelines

### Frontend (TypeScript/React)

- **TypeScript**: Use TypeScript for all new code. Avoid `any` types when possible.
- **React Best Practices**:
  - Use functional components with hooks
  - Keep components small and focused
  - Use proper prop typing
- **Styling**:
  - Use Tailwind CSS for styling
  - Follow Shadcn UI component patterns
- **File Naming**:
  - Components: PascalCase (e.g., `PromptBuilder.tsx`)
  - Utilities: camelCase (e.g., `api.ts`)
  - Pages: kebab-case (e.g., `prompt-detail.tsx`)

### Backend Node.js (TypeScript/Express)

- **TypeScript**: Use TypeScript for type safety
- **Express Best Practices**:
  - Use async/await for async operations
  - Handle errors properly with try-catch
  - Use Prisma for all database operations
- **API Design**:
  - Follow RESTful conventions
  - Return consistent JSON responses
  - Use proper HTTP status codes

### Backend Python (FastAPI)

- **Style Guide**: Follow [PEP 8](https://pep8.org/)
- **Type Hints**: Use type hints for function parameters and return types
- **Code Formatting**: Use Black for code formatting
- **Docstrings**: Use Google-style docstrings for documentation

Example:

```python
def execute_prompt(
    prompt_id: str,
    input_data: dict,
    provider: str = "openai"
) -> dict:
    """
    Execute a prompt with the given input data.

    Args:
        prompt_id: The ID of the prompt to execute
        input_data: Input data for the prompt
        provider: LLM provider to use (default: openai)

    Returns:
        Dictionary containing the execution result
    """
    ...
```

## 🧪 Testing

Before submitting a PR, ensure:

- ✅ **All tests pass** (when tests are added)
- ✅ **Code is properly formatted** (no linting errors)
- ✅ **Manual testing is done** for your changes
- ✅ **No console errors** in browser/dev tools
- ✅ **API endpoints work** as expected

### Testing Checklist

- [ ] Test your changes locally
- [ ] Test with different LLM providers
- [ ] Test error handling
- [ ] Test edge cases
- [ ] Verify UI responsiveness
- [ ] Check browser console for errors

## 🔍 Pull Request Process

1. **Update your fork**:

   ```bash
   git fetch upstream
   git checkout master
   git merge upstream/master
   ```

2. **Create your feature branch**:

   ```bash
   git checkout -b feat/your-feature-name
   ```

3. **Make your changes** and commit using conventional commits

4. **Push to your fork**:

   ```bash
   git push origin feat/your-feature-name
   ```

5. **Create a Pull Request** on GitHub:

   - Provide a clear title and description
   - Reference any related issues
   - Include screenshots if UI changes
   - Explain what your changes do and why

6. **Wait for review**:
   - Address any feedback
   - Make requested changes
   - Update your PR if needed

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Documentation is updated if needed
- [ ] Tests are added/updated if applicable
- [ ] Commit messages follow conventional commits
- [ ] No linting errors
- [ ] All checks pass

## 📚 Documentation

When making changes:

- **Update README.md** if you add new features or change setup
- **Update code comments** for complex logic
- **Add JSDoc/TypeDoc** comments for public APIs
- **Update API documentation** if endpoints change

## 🐛 Reporting Bugs

If you find a bug:

1. **Check existing issues** on [GitHub Issues](https://github.com/srdarkseer/PromptForge/issues)
2. **Create a new issue** with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Node version, etc.)
   - Screenshots if applicable

## 💡 Suggesting Features

Have an idea for a new feature?

1. **Check existing issues** to see if it's already suggested
2. **Create a feature request** with:
   - Clear description of the feature
   - Use case and motivation
   - Possible implementation approach (optional)

## 🤝 Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Follow the project's coding standards

## ❓ Questions?

- **Open an issue** on [GitHub](https://github.com/srdarkseer/PromptForge/issues)
- **Check the documentation** in the README.md
- **Review existing code** for examples

## 🙏 Thank You!

Your contributions make PromptForge better for everyone. Thank you for taking the time to contribute!

---

**Repository**: [https://github.com/srdarkseer/PromptForge](https://github.com/srdarkseer/PromptForge)

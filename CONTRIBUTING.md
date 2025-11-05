# Contributing to PromptForge

Thank you for your interest in contributing to PromptForge! This document provides guidelines and instructions for contributing.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone <your-fork-url>`
3. Create a new branch: `git checkout -b feat/your-feature-name`
4. Make your changes
5. Commit using conventional commits (see below)
6. Push to your fork: `git push origin feat/your-feature-name`
7. Create a Pull Request

## Commit Conventions

This project uses conventional commits. Format your commits as:

```
<type>: <subject>
```

### Types:
- `feat:` - A new feature
- `fix:` - A bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or fixing tests
- `chore:` - Other changes (dependencies, build, etc.)

### Examples:
- `feat: add user authentication`
- `fix: resolve login button issue`
- `docs: update API documentation`

## Development Setup

See the main [README.md](README.md) for setup instructions.

## Code Style

### Frontend (TypeScript/React)
- Use TypeScript for type safety
- Follow React best practices
- Use ESLint and Prettier (configured in `.vscode/settings.json`)

### Backend Node.js
- Use TypeScript
- Follow Express.js best practices
- Use Prisma for database operations

### Backend Python
- Follow PEP 8 style guide
- Use type hints where possible
- Format with Black

## Testing

Before submitting a PR, ensure:
- All tests pass (when tests are added)
- Code is properly formatted
- No linting errors
- Manual testing is done for your changes

## Pull Request Process

1. Update documentation if needed
2. Ensure your code follows the project's style guidelines
3. Add tests if applicable
4. Update the CHANGELOG.md if you're making significant changes
5. Wait for code review and address any feedback

## Questions?

Open an issue or reach out to the maintainers.


from typing import Dict, Any, Optional
try:
    from sentence_transformers import SentenceTransformer
    SENTENCE_TRANSFORMERS_AVAILABLE = True
except ImportError:
    SENTENCE_TRANSFORMERS_AVAILABLE = False
    SentenceTransformer = None
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import re


class ScoringEngine:
    """
    Scoring engine for evaluating LLM outputs.
    Computes similarity, quality, and other metrics.
    """

    def __init__(self):
        # Lazy load the model to avoid loading on import
        self._model = None

    @property
    def model(self):
        if self._model is None and SENTENCE_TRANSFORMERS_AVAILABLE:
            try:
                self._model = SentenceTransformer("all-MiniLM-L6-v2")
            except Exception:
                self._model = None
        return self._model

    def evaluate(
        self,
        actual_output: str,
        expected_output: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, float]:
        """
        Evaluate LLM output and return scores.

        Args:
            expected_output: Expected output for comparison (optional)
            actual_output: Actual output from LLM
            metadata: Additional metadata (latency, cost, etc.)

        Returns:
            Dictionary with scores:
            - similarity: Cosine similarity if expected_output provided (0-1)
            - quality: Overall quality score (0-1)
            - coherence: Text coherence score (0-1)
            - completeness: Output completeness score (0-1)
        """
        scores = {}

        # Calculate similarity if expected output is provided
        if expected_output:
            similarity = self._calculate_similarity(expected_output, actual_output)
            scores["similarity"] = similarity
        else:
            scores["similarity"] = None

        # Calculate quality metrics
        scores["quality"] = self._calculate_quality(actual_output)
        scores["coherence"] = self._calculate_coherence(actual_output)
        scores["completeness"] = self._calculate_completeness(actual_output)

        # Add metadata if provided
        if metadata:
            scores.update({f"meta_{k}": v for k, v in metadata.items()})

        return scores

    def _calculate_similarity(self, expected: str, actual: str) -> float:
        """Calculate cosine similarity between expected and actual outputs."""
        if self.model is None:
            # Fallback: simple word overlap similarity
            expected_words = set(expected.lower().split())
            actual_words = set(actual.lower().split())
            if len(expected_words) == 0:
                return 0.0
            overlap = len(expected_words & actual_words)
            return float(overlap / len(expected_words))
        
        try:
            embeddings = self.model.encode([expected, actual])
            similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
            # Normalize to 0-1 range
            return float(max(0, min(1, (similarity + 1) / 2)))
        except Exception as e:
            print(f"Error calculating similarity: {e}")
            # Fallback to word overlap
            expected_words = set(expected.lower().split())
            actual_words = set(actual.lower().split())
            if len(expected_words) == 0:
                return 0.0
            overlap = len(expected_words & actual_words)
            return float(overlap / len(expected_words))

    def _calculate_quality(self, output: str) -> float:
        """
        Calculate overall quality score based on multiple factors:
        - Length (not too short, not too long)
        - Sentence structure
        - Vocabulary diversity
        """
        if not output or len(output.strip()) == 0:
            return 0.0

        scores = []

        # Length score (optimal range: 50-500 words)
        word_count = len(output.split())
        if 50 <= word_count <= 500:
            length_score = 1.0
        elif word_count < 50:
            length_score = word_count / 50
        else:
            length_score = max(0.5, 1.0 - (word_count - 500) / 1000)
        scores.append(length_score)

        # Sentence structure score
        sentences = re.split(r"[.!?]+", output)
        sentences = [s.strip() for s in sentences if s.strip()]
        if len(sentences) > 0:
            avg_sentence_length = sum(len(s.split()) for s in sentences) / len(sentences)
            # Optimal sentence length: 10-25 words
            if 10 <= avg_sentence_length <= 25:
                structure_score = 1.0
            else:
                structure_score = max(0.5, 1.0 - abs(avg_sentence_length - 17.5) / 17.5)
        else:
            structure_score = 0.5
        scores.append(structure_score)

        # Vocabulary diversity (unique words / total words)
        words = output.lower().split()
        unique_words = len(set(words))
        diversity_score = unique_words / max(len(words), 1)
        scores.append(min(1.0, diversity_score * 2))  # Scale to make it meaningful

        return sum(scores) / len(scores)

    def _calculate_coherence(self, output: str) -> float:
        """
        Calculate text coherence score.
        Simple heuristic based on sentence transitions and structure.
        """
        if not output or len(output.strip()) == 0:
            return 0.0

        # Check for proper sentence endings
        sentences = re.split(r"[.!?]+", output)
        sentences = [s.strip() for s in sentences if s.strip()]

        if len(sentences) < 2:
            return 0.7  # Single sentence is somewhat coherent

        # Check for transition words/phrases
        transition_words = [
            "however", "therefore", "furthermore", "moreover", "additionally",
            "consequently", "thus", "hence", "meanwhile", "subsequently",
            "also", "and", "but", "or", "so", "because", "although",
        ]

        transition_count = sum(
            1 for word in output.lower().split()
            if word in transition_words
        )

        # Normalize by number of sentences
        coherence_score = min(1.0, transition_count / max(len(sentences) - 1, 1))

        return coherence_score

    def _calculate_completeness(self, output: str) -> float:
        """
        Calculate completeness score.
        Checks if output appears to be a complete thought/response.
        """
        if not output or len(output.strip()) == 0:
            return 0.0

        scores = []

        # Has proper ending punctuation
        has_ending = output.strip()[-1] in ".!?"
        scores.append(1.0 if has_ending else 0.7)

        # Minimum length (complete responses are usually > 20 characters)
        length_score = min(1.0, len(output) / 100)
        scores.append(length_score)

        # Has some structure (multiple sentences or well-formed paragraph)
        sentences = re.split(r"[.!?]+", output)
        sentences = [s.strip() for s in sentences if s.strip()]
        structure_score = min(1.0, len(sentences) / 3)
        scores.append(structure_score)

        return sum(scores) / len(scores)


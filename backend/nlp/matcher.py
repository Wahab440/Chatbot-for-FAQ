from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import json
import os
from .preprocess import preprocess_text

class FAQMatcher:
    def __init__(self, faqs_path):
        self.faqs_path = faqs_path
        self.faqs = []
        self.vectorizer = TfidfVectorizer()
        self.faq_vectors = None
        self.load_faqs()

    def load_faqs(self):
        if not os.path.exists(self.faqs_path):
            print(f"FAQ file not found: {self.faqs_path}")
            return

        with open(self.faqs_path, 'r', encoding='utf-8') as f:
            self.faqs = json.load(f)

        if not self.faqs:
            print("No FAQs loaded.")
            return

        # Precompute vectors for performance
        questions = [preprocess_text(faq['question']) for faq in self.faqs]
        self.faq_vectors = self.vectorizer.fit_transform(questions)

    def get_best_match(self, user_query, threshold=0.3):
        if not self.faqs or self.faq_vectors is None:
            return None, 0.0

        processed_query = preprocess_text(user_query)
        if not processed_query:
            return None, 0.0

        query_vector = self.vectorizer.transform([processed_query])
        similarities = cosine_similarity(query_vector, self.faq_vectors).flatten()
        
        best_index = similarities.argmax()
        best_score = similarities[best_index]

        if best_score >= threshold:
            return self.faqs[best_index], float(best_score)
        
        return None, float(best_score)

import sqlite3
import json
from datetime import datetime
from typing import List, Dict, Optional, Any
import threading

class Database:
    def __init__(self, db_path='english_tutor.db'):
        self.db_path = db_path
        self.local = threading.local()
        self.init_database()

    def get_connection(self):
        """Get thread-local database connection"""
        if not hasattr(self.local, 'conn'):
            self.local.conn = sqlite3.connect(self.db_path, check_same_thread=False)
            self.local.conn.row_factory = sqlite3.Row
        return self.local.conn

    def init_database(self):
        """Initialize database schema"""
        conn = self.get_connection()
        cursor = conn.cursor()

        # Users table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password_hash TEXT,
            created_at TEXT
        )
        ''')

        # Conversations table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            situation_id INTEGER,
            situation_title TEXT,
            messages TEXT,
            corrections TEXT,
            timestamp TEXT,
            completed BOOLEAN,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Corrections table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS corrections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            conversation_id INTEGER,
            original TEXT,
            corrected TEXT,
            explanation TEXT,
            category TEXT,
            timestamp TEXT,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Custom situations table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS custom_situations (
            id TEXT PRIMARY KEY,
            user_id INTEGER,
            title TEXT,
            description TEXT,
            level TEXT,
            scenario TEXT,
            created_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Vocabulary words table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS vocabulary (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            word TEXT,
            pos TEXT,
            definition TEXT,
            example TEXT,
            source_situation TEXT,
            saved_at TEXT,
            review_count INTEGER DEFAULT 0,
            mastered BOOLEAN DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Flashcards table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS flashcards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            front TEXT,
            back TEXT,
            category TEXT,
            next_review TEXT,
            review_count INTEGER DEFAULT 0,
            ease_factor REAL DEFAULT 2.5,
            interval INTEGER DEFAULT 1,
            created_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Daily goals table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS daily_goals (
            user_id INTEGER PRIMARY KEY,
            conversations_target INTEGER DEFAULT 3,
            mcq_target INTEGER DEFAULT 10,
            conversations_today INTEGER DEFAULT 0,
            mcq_correct_today INTEGER DEFAULT 0,
            current_date TEXT,
            streak INTEGER DEFAULT 0,
            last_activity_date TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Achievements table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS achievements (
            id TEXT,
            user_id INTEGER,
            name TEXT,
            description TEXT,
            icon TEXT,
            unlocked_at TEXT,
            PRIMARY KEY (id, user_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Writing submissions table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS writing_submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            prompt TEXT,
            content TEXT,
            level TEXT,
            scores TEXT,
            feedback TEXT,
            submitted_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Daily challenges table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS daily_challenges (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            challenge_date TEXT,
            challenge_type TEXT,
            completed BOOLEAN DEFAULT 0,
            score INTEGER,
            completed_at TEXT,
            UNIQUE(user_id, challenge_date),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Reading exercises table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS reading_exercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            title TEXT,
            passage TEXT,
            level TEXT,
            topic TEXT,
            passage_type TEXT,
            questions TEXT,
            user_answers TEXT,
            score INTEGER,
            completed_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Debate sessions table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS debate_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            topic TEXT,
            position TEXT,
            level TEXT,
            category TEXT,
            exchanges TEXT,
            scores TEXT,
            overall_score INTEGER,
            completed_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Error correction exercises table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS error_correction_exercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            topic TEXT,
            level TEXT,
            error_types TEXT,
            total_errors INTEGER,
            errors_found INTEGER,
            score INTEGER,
            completed_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Sentence builder sessions table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS sentence_builder_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            level TEXT,
            exercise_type TEXT,
            grammar_focus TEXT,
            total_exercises INTEGER,
            correct_count INTEGER,
            score INTEGER,
            completed_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        # Collocation sessions table
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS collocation_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            category TEXT,
            level TEXT,
            quiz_type TEXT,
            total_questions INTEGER,
            correct_count INTEGER,
            score INTEGER,
            completed_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        ''')

        conn.commit()
        print("Database initialized successfully")

    # ==================== USER MANAGEMENT ====================

    def create_user(self, username, email, password_hash):
        """Create a new user"""
        conn = self.get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('INSERT INTO users (username, email, password_hash, created_at) VALUES (?, ?, ?, ?)',
                           (username, email, password_hash, datetime.now().isoformat()))
            user_id = cursor.lastrowid
            
            # Initialize daily goals for new user
            cursor.execute('INSERT INTO daily_goals (user_id, conversations_target, mcq_target) VALUES (?, 3, 10)', (user_id,))
            
            conn.commit()
            return user_id
        except sqlite3.IntegrityError:
            return None

    def get_user_by_email(self, email):
        """Get user by email"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
        row = cursor.fetchone()
        if row:
            return dict(row)
        return None

    def get_user_by_id(self, user_id):
        """Get user by ID"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        row = cursor.fetchone()
        if row:
            return dict(row)
        return None

    # ==================== CONVERSATIONS ====================

    def save_conversation(self, conversation: Dict, user_id: int) -> int:
        """Save a conversation and return its ID"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        INSERT INTO conversations (user_id, situation_id, situation_title, messages, corrections, timestamp, completed)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            conversation['situation_id'],
            conversation['situation_title'],
            json.dumps(conversation['messages']),
            json.dumps(conversation['corrections']),
            conversation['timestamp'],
            conversation['completed']
        ))

        conv_id = cursor.lastrowid
        conn.commit()

        # Save corrections
        for correction in conversation['corrections']:
            self.save_correction(conv_id, correction, user_id)

        return conv_id

    def get_conversations(self, user_id: int) -> List[Dict]:
        """Get all conversations for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM conversations WHERE user_id = ? ORDER BY timestamp DESC', (user_id,))
        rows = cursor.fetchall()

        conversations = []
        for row in rows:
            conversations.append({
                'id': row['id'],
                'situation_id': row['situation_id'],
                'situation_title': row['situation_title'],
                'messages': json.loads(row['messages']),
                'corrections': json.loads(row['corrections']),
                'timestamp': row['timestamp'],
                'completed': bool(row['completed'])
            })

        return conversations

    def get_conversation_by_id(self, conv_id: int, user_id: int) -> Optional[Dict]:
        """Get a specific conversation"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM conversations WHERE id = ? AND user_id = ?', (conv_id, user_id))
        row = cursor.fetchone()

        if row:
            return {
                'id': row['id'],
                'situation_id': row['situation_id'],
                'situation_title': row['situation_title'],
                'messages': json.loads(row['messages']),
                'corrections': json.loads(row['corrections']),
                'timestamp': row['timestamp'],
                'completed': bool(row['completed'])
            }
        return None

    # ==================== CORRECTIONS ====================

    def save_correction(self, conversation_id: int, correction: Dict, user_id: int):
        """Save a correction"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        INSERT INTO corrections (user_id, conversation_id, original, corrected, explanation, category, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            conversation_id,
            correction['original'],
            correction['corrected'],
            correction['explanation'],
            correction['category'],
            correction.get('timestamp', datetime.now().isoformat())
        ))

        conn.commit()

    def get_all_corrections(self, user_id: int) -> List[Dict]:
        """Get all corrections for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        SELECT c.*, conv.situation_title
        FROM corrections c
        LEFT JOIN conversations conv ON c.conversation_id = conv.id
        WHERE c.user_id = ?
        ORDER BY c.timestamp DESC
        ''', (user_id,))

        rows = cursor.fetchall()

        corrections = []
        for row in rows:
            corrections.append({
                'id': row['id'],
                'conversation_id': row['conversation_id'],
                'original': row['original'],
                'corrected': row['corrected'],
                'explanation': row['explanation'],
                'category': row['category'],
                'timestamp': row['timestamp'],
                'situation_title': row['situation_title']
            })

        return corrections

    # ==================== CUSTOM SITUATIONS ====================

    def save_custom_situation(self, situation: Dict, user_id: int):
        """Save a custom situation"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        INSERT OR REPLACE INTO custom_situations (id, user_id, title, description, level, scenario, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            situation['id'],
            user_id,
            situation['title'],
            situation['description'],
            situation['level'],
            situation['scenario'],
            situation.get('created_at', datetime.now().isoformat())
        ))

        conn.commit()

    def get_custom_situations(self, user_id: int) -> List[Dict]:
        """Get all custom situations for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM custom_situations WHERE user_id = ? ORDER BY created_at DESC', (user_id,))
        rows = cursor.fetchall()

        situations = []
        for row in rows:
            situations.append({
                'id': row['id'],
                'title': row['title'],
                'description': row['description'],
                'level': row['level'],
                'scenario': row['scenario'],
                'created_at': row['created_at']
            })

        return situations

    # ==================== VOCABULARY ====================

    def save_vocabulary(self, word_data: Dict, user_id: int) -> int:
        """Save a vocabulary word"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        INSERT INTO vocabulary (user_id, word, pos, definition, example, source_situation, saved_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            word_data['word'],
            word_data['pos'],
            word_data['definition'],
            word_data['example'],
            word_data.get('source_situation', ''),
            datetime.now().isoformat()
        ))

        word_id = cursor.lastrowid
        conn.commit()
        return word_id

    def get_vocabulary(self, user_id: int) -> List[Dict]:
        """Get all vocabulary words for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM vocabulary WHERE user_id = ? ORDER BY saved_at DESC', (user_id,))
        rows = cursor.fetchall()

        words = []
        for row in rows:
            words.append({
                'id': row['id'],
                'word': row['word'],
                'pos': row['pos'],
                'definition': row['definition'],
                'example': row['example'],
                'source_situation': row['source_situation'],
                'saved_at': row['saved_at'],
                'review_count': row['review_count'],
                'mastered': bool(row['mastered'])
            })

        return words

    def delete_vocabulary(self, word_id: int, user_id: int):
        """Delete a vocabulary word"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('DELETE FROM vocabulary WHERE id = ? AND user_id = ?', (word_id, user_id))
        conn.commit()

    # ==================== FLASHCARDS ====================

    def save_flashcard(self, flashcard: Dict, user_id: int) -> int:
        """Save a flashcard"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        INSERT INTO flashcards (user_id, front, back, category, next_review, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            flashcard['front'],
            flashcard['back'],
            flashcard['category'],
            flashcard.get('next_review', datetime.now().isoformat()),
            datetime.now().isoformat()
        ))

        card_id = cursor.lastrowid
        conn.commit()
        return card_id

    def get_flashcards(self, user_id: int, due_only: bool = False) -> List[Dict]:
        """Get flashcards for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        if due_only:
            cursor.execute('''
            SELECT * FROM flashcards
            WHERE user_id = ? AND next_review <= ?
            ORDER BY next_review ASC
            ''', (user_id, datetime.now().isoformat()))
        else:
            cursor.execute('SELECT * FROM flashcards WHERE user_id = ? ORDER BY created_at DESC', (user_id,))

        rows = cursor.fetchall()

        cards = []
        for row in rows:
            cards.append({
                'id': row['id'],
                'front': row['front'],
                'back': row['back'],
                'category': row['category'],
                'next_review': row['next_review'],
                'review_count': row['review_count'],
                'ease_factor': row['ease_factor'],
                'interval': row['interval']
            })

        return cards

    def update_flashcard(self, card_id: int, updates: Dict, user_id: int):
        """Update a flashcard"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        UPDATE flashcards
        SET next_review = ?, review_count = ?, ease_factor = ?, interval = ?
        WHERE id = ? AND user_id = ?
        ''', (
            updates['next_review'],
            updates['review_count'],
            updates['ease_factor'],
            updates['interval'],
            card_id,
            user_id
        ))

        conn.commit()

    # ==================== DAILY GOALS ====================

    def get_daily_goals(self, user_id: int) -> Dict:
        """Get daily goals for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM daily_goals WHERE user_id = ?', (user_id,))
        row = cursor.fetchone()

        if row:
            return {
                'conversations_target': row['conversations_target'],
                'mcq_target': row['mcq_target'],
                'today': {
                    'conversations': row['conversations_today'],
                    'mcq_correct': row['mcq_correct_today'],
                    'date': row['current_date']
                },
                'streak': row['streak'],
                'last_activity_date': row['last_activity_date']
            }

        # If user has no goals record (should be created on signup), return defaults
        return {
            'conversations_target': 3,
            'mcq_target': 10,
            'today': {'conversations': 0, 'mcq_correct': 0, 'date': None},
            'streak': 0,
            'last_activity_date': None
        }

    def update_daily_goals(self, goals: Dict, user_id: int):
        """Update daily goals for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()

        today = goals['today']
        
        # Check if record exists
        cursor.execute('SELECT 1 FROM daily_goals WHERE user_id = ?', (user_id,))
        exists = cursor.fetchone()

        if exists:
            cursor.execute('''
            UPDATE daily_goals
            SET conversations_target = ?,
                mcq_target = ?,
                conversations_today = ?,
                mcq_correct_today = ?,
                current_date = ?,
                streak = ?,
                last_activity_date = ?
            WHERE user_id = ?
            ''', (
                goals['conversations_target'],
                goals['mcq_target'],
                today['conversations'],
                today['mcq_correct'],
                today['date'],
                goals['streak'],
                goals['last_activity_date'],
                user_id
            ))
        else:
            cursor.execute('''
            INSERT INTO daily_goals (user_id, conversations_target, mcq_target, conversations_today, mcq_correct_today, current_date, streak, last_activity_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                goals['conversations_target'],
                goals['mcq_target'],
                today['conversations'],
                today['mcq_correct'],
                today['date'],
                goals['streak'],
                goals['last_activity_date']
            ))

        conn.commit()

    # ==================== ACHIEVEMENTS ====================

    def save_achievement(self, achievement: Dict, user_id: int):
        """Save an unlocked achievement"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('''
        INSERT OR REPLACE INTO achievements (id, user_id, name, description, icon, unlocked_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            achievement['id'],
            user_id,
            achievement['name'],
            achievement['description'],
            achievement['icon'],
            achievement['unlocked_at']
        ))

        conn.commit()

    def get_achievements(self, user_id: int) -> List[Dict]:
        """Get all unlocked achievements"""
        conn = self.get_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM achievements WHERE user_id = ? ORDER BY unlocked_at DESC', (user_id,))
        rows = cursor.fetchall()

        achievements = []
        for row in rows:
            achievements.append({
                'id': row['id'],
                'name': row['name'],
                'description': row['description'],
                'icon': row['icon'],
                'unlocked_at': row['unlocked_at']
            })

        return achievements

    # ==================== WRITING SUBMISSIONS ====================

    def save_writing_submission(self, submission: Dict, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT INTO writing_submissions (user_id, prompt, content, level, scores, feedback, submitted_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            submission['prompt'],
            submission['content'],
            submission['level'],
            json.dumps(submission['scores']),
            submission['feedback'],
            datetime.now().isoformat()
        ))
        sub_id = cursor.lastrowid
        conn.commit()
        return sub_id

    def get_writing_submissions(self, user_id: int) -> List[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM writing_submissions WHERE user_id = ? ORDER BY submitted_at DESC LIMIT 20', (user_id,))
        rows = cursor.fetchall()
        submissions = []
        for row in rows:
            submissions.append({
                'id': row['id'],
                'prompt': row['prompt'],
                'content': row['content'],
                'level': row['level'],
                'scores': json.loads(row['scores']) if row['scores'] else {},
                'feedback': row['feedback'],
                'submitted_at': row['submitted_at']
            })
        return submissions

    # ==================== DAILY CHALLENGES ====================

    def save_daily_challenge(self, challenge: Dict, user_id: int):
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT OR REPLACE INTO daily_challenges (user_id, challenge_date, challenge_type, completed, score, completed_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            challenge['challenge_date'],
            challenge['challenge_type'],
            challenge.get('completed', False),
            challenge.get('score', 0),
            challenge.get('completed_at', datetime.now().isoformat())
        ))
        conn.commit()

    def get_daily_challenge(self, date: str, user_id: int) -> Optional[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM daily_challenges WHERE challenge_date = ? AND user_id = ?', (date, user_id))
        row = cursor.fetchone()
        if row:
            return {
                'id': row['id'],
                'challenge_date': row['challenge_date'],
                'challenge_type': row['challenge_type'],
                'completed': bool(row['completed']),
                'score': row['score'],
                'completed_at': row['completed_at']
            }
        return None

    def get_challenge_streak(self, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT challenge_date FROM daily_challenges WHERE completed = 1 AND user_id = ? ORDER BY challenge_date DESC', (user_id,))
        rows = cursor.fetchall()
        if not rows:
            return 0
        streak = 0
        from datetime import timedelta
        expected = datetime.now().date()
        for row in rows:
            challenge_date = datetime.fromisoformat(row['challenge_date']).date()
            if challenge_date == expected:
                streak += 1
                expected -= timedelta(days=1)
            elif challenge_date == expected - timedelta(days=1):
                streak += 1
                expected = challenge_date - timedelta(days=1)
            else:
                break
        return streak

    # ==================== READING EXERCISES ====================

    def save_reading_exercise(self, exercise: Dict, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT INTO reading_exercises (user_id, title, passage, level, topic, passage_type, questions, user_answers, score, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            exercise.get('title', ''),
            exercise.get('passage', ''),
            exercise.get('level', ''),
            exercise.get('topic', ''),
            exercise.get('passage_type', ''),
            json.dumps(exercise.get('questions', [])),
            json.dumps(exercise.get('user_answers', [])),
            exercise.get('score', 0),
            datetime.now().isoformat()
        ))
        ex_id = cursor.lastrowid
        conn.commit()
        return ex_id

    def get_reading_exercises(self, user_id: int) -> List[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM reading_exercises WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20', (user_id,))
        rows = cursor.fetchall()
        return [{'id': r['id'], 'title': r['title'], 'level': r['level'], 'topic': r['topic'],
                 'passage_type': r['passage_type'], 'score': r['score'], 'completed_at': r['completed_at']} for r in rows]

    # ==================== DEBATE SESSIONS ====================

    def save_debate_session(self, session: Dict, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT INTO debate_sessions (user_id, topic, position, level, category, exchanges, scores, overall_score, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            session.get('topic', ''),
            session.get('position', ''),
            session.get('level', ''),
            session.get('category', ''),
            json.dumps(session.get('exchanges', [])),
            json.dumps(session.get('scores', {})),
            session.get('overall_score', 0),
            datetime.now().isoformat()
        ))
        s_id = cursor.lastrowid
        conn.commit()
        return s_id

    def get_debate_sessions(self, user_id: int) -> List[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM debate_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20', (user_id,))
        rows = cursor.fetchall()
        return [{'id': r['id'], 'topic': r['topic'], 'position': r['position'], 'level': r['level'],
                 'category': r['category'], 'overall_score': r['overall_score'], 'completed_at': r['completed_at']} for r in rows]

    # ==================== ERROR CORRECTION ====================

    def save_error_correction(self, exercise: Dict, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT INTO error_correction_exercises (user_id, topic, level, error_types, total_errors, errors_found, score, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            exercise.get('topic', ''),
            exercise.get('level', ''),
            json.dumps(exercise.get('error_types', [])),
            exercise.get('total_errors', 0),
            exercise.get('errors_found', 0),
            exercise.get('score', 0),
            datetime.now().isoformat()
        ))
        ex_id = cursor.lastrowid
        conn.commit()
        return ex_id

    def get_error_corrections(self, user_id: int) -> List[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM error_correction_exercises WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20', (user_id,))
        rows = cursor.fetchall()
        return [{'id': r['id'], 'topic': r['topic'], 'level': r['level'], 'total_errors': r['total_errors'],
                 'errors_found': r['errors_found'], 'score': r['score'], 'completed_at': r['completed_at']} for r in rows]

    # ==================== SENTENCE BUILDER ====================

    def save_sentence_builder_session(self, session: Dict, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT INTO sentence_builder_sessions (user_id, level, exercise_type, grammar_focus, total_exercises, correct_count, score, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            session.get('level', ''),
            session.get('exercise_type', ''),
            session.get('grammar_focus', ''),
            session.get('total_exercises', 0),
            session.get('correct_count', 0),
            session.get('score', 0),
            datetime.now().isoformat()
        ))
        s_id = cursor.lastrowid
        conn.commit()
        return s_id

    def get_sentence_builder_sessions(self, user_id: int) -> List[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM sentence_builder_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20', (user_id,))
        rows = cursor.fetchall()
        return [{'id': r['id'], 'level': r['level'], 'exercise_type': r['exercise_type'],
                 'grammar_focus': r['grammar_focus'], 'score': r['score'], 'completed_at': r['completed_at']} for r in rows]

    # ==================== COLLOCATIONS ====================

    def save_collocation_session(self, session: Dict, user_id: int) -> int:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
        INSERT INTO collocation_sessions (user_id, category, level, quiz_type, total_questions, correct_count, score, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            session.get('category', ''),
            session.get('level', ''),
            session.get('quiz_type', ''),
            session.get('total_questions', 0),
            session.get('correct_count', 0),
            session.get('score', 0),
            datetime.now().isoformat()
        ))
        s_id = cursor.lastrowid
        conn.commit()
        return s_id

    def get_collocation_sessions(self) -> List[Dict]:
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM collocation_sessions ORDER BY completed_at DESC LIMIT 20')
        rows = cursor.fetchall()
        return [{'id': r['id'], 'category': r['category'], 'level': r['level'], 'quiz_type': r['quiz_type'],
                 'score': r['score'], 'completed_at': r['completed_at']} for r in rows]

    # ==================== STATS & ANALYTICS ====================

    def get_stats(self) -> Dict:
        """Get statistics"""
        conn = self.get_connection()
        cursor = conn.cursor()

        # Total conversations
        cursor.execute('SELECT COUNT(*) as count FROM conversations')
        total_conversations = cursor.fetchone()['count']

        # Total corrections
        cursor.execute('SELECT COUNT(*) as count FROM corrections')
        total_corrections = cursor.fetchone()['count']

        # Unique situations
        cursor.execute('SELECT COUNT(DISTINCT situation_id) as count FROM conversations')
        unique_situations = cursor.fetchone()['count']

        return {
            'total_conversations': total_conversations,
            'total_corrections': total_corrections,
            'unique_situations': unique_situations,
            'total_situations': 500  # Base situations
        }

    def close(self):
        """Close database connection"""
        if hasattr(self.local, 'conn'):
            self.local.conn.close()

# Global database instance
db = Database()

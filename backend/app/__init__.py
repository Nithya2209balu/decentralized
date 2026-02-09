import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from .config import Config

# Initialize MongoDB client
mongo_client = None
db = None

def create_app():
    """Application factory pattern"""
    global mongo_client, db
    
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": "*",
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "X-Wallet-Address"]
        }
    })
    
    # Initialize MongoDB
    mongo_client = MongoClient(app.config['MONGO_URI'])
    db = mongo_client[app.config['DB_NAME']]
    
    # Register blueprints
    from .routes import auth, user, post, comment, interaction, follow, search, admin
    
    app.register_blueprint(auth.bp)
    app.register_blueprint(user.bp)
    app.register_blueprint(post.bp)
    app.register_blueprint(comment.bp)
    app.register_blueprint(interaction.bp)
    app.register_blueprint(follow.bp)
    app.register_blueprint(search.bp)
    app.register_blueprint(admin.bp)
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return {"error": "Not found"}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return {"error": "Internal server error"}, 500
    
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        uploads_dir = os.path.abspath(os.path.join(app.root_path, '..', app.config['UPLOAD_FOLDER']))
        return send_from_directory(uploads_dir, filename)

    return app

def get_db():
    """Get database instance"""
    return db

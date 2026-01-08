#!/bin/bash

# Quick Start Script for Plant Disease Classifier
# This script helps you start both backend and frontend quickly

echo "🌿 Plant Disease Classifier - Quick Start"
echo "=========================================="
echo ""

# Function to print colored messages
print_success() {
    echo "✅ $1"
}

print_error() {
    echo "❌ $1"
}

print_warning() {
    echo "⚠️  $1"
}

print_info() {
    echo "ℹ️  $1"
}

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    print_error "Python 3 is not installed. Please install Python 3.10+"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

echo "📦 Checking dependencies..."
echo ""

# Check if model exists
if [ ! -f "backend/models/final_model.pth" ]; then
    print_warning "Model file not found at backend/models/final_model.pth"
    print_info "Please place your trained model in the backend/models/ directory"
    read -p "Do you want to continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Main menu
echo "What would you like to do?"
echo ""
echo "1) Setup & Start Backend only"
echo "2) Setup & Start Frontend only"
echo "3) Setup & Start Both (Full Stack)"
echo "4) Just Start Backend (already setup)"
echo "5) Just Start Frontend (already setup)"
echo "6) Exit"
echo ""
read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        echo ""
        print_info "Setting up Backend..."
        cd backend
        python3 -m venv venv
        source venv/bin/activate
        pip install -r requirements.txt
        mkdir -p models
        print_success "Backend setup complete!"
        print_info "Starting backend..."
        python main.py
        ;;
    2)
        echo ""
        print_info "Setting up Frontend..."
        cd frontend
        npm install
        print_success "Frontend setup complete!"
        print_info "Starting frontend..."
        npm start
        ;;
    3)
        echo ""
        print_info "Setting up Backend..."
        cd backend
        python3 -m venv venv
        source venv/bin/activate
        pip install -r requirements.txt
        mkdir -p models
        python main.py &
        cd ..
        
        sleep 3
        print_success "Backend running!"
        
        print_info "Setting up Frontend..."
        cd frontend
        npm install
        print_success "Frontend setup complete!"
        npm start
        ;;
    4)
        echo ""
        print_info "Starting backend..."
        cd backend
        source venv/bin/activate
        python main.py
        ;;
    5)
        echo ""
        print_info "Starting frontend..."
        cd frontend
        npm start
        ;;
    6)
        print_info "Exiting..."
        exit 0
        ;;
    *)
        print_error "Invalid choice. Exiting..."
        exit 1
        ;;
esac

import pytest
from fastapi.testclient import TestClient
from backend.main import app  # Adjust the import based on your project structure

client = TestClient(app)

def test_chatbot_responses():
    response = client.post("/chat", json={"message": "hello"})
    assert response.json() == {"response": "Hello! How can I assist you today?"}

    response = client.post("/chat", json={"message": "What is the installation cost?"})
    assert response.json() == {"response": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies."}

    response = client.post("/chat", json={"message": "Tell me about government subsidies."})
    assert response.json() == {"response": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations."}

    response = client.post("/chat", json={"message": "What is solar energy?"})
    assert response.json() == {"response": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint."}

    response = client.post("/chat", json={"message": "help"})
    assert response.json() == {"response": "You can ask me about your solar report, installation costs, or government subsidies."}

    response = client.post("/chat", json={"message": "unknown"})
    assert response.json() == {"response": "I'm here to help! What do you need?"}

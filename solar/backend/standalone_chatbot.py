from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn

app = FastAPI()

class ChatMessage(BaseModel):
    message: str

@app.post("/chatbot")
async def chatbot(chat_message: ChatMessage):
    """Chatbot endpoint to handle solar energy related queries."""
    message = chat_message.message.lower().strip()

    # Define responses for different queries
    responses = {
        "hello": "Hello! How can I assist you today?",
        "hi": "Hello! How can I assist you today?",
        "help": "You can ask me about your solar report, installation costs, or government subsidies.",
        "what is the installation cost": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies.",
        "installation cost": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies.",
        "cost": "The installation cost for solar panels can vary, but it typically ranges from $15,000 to $25,000 before any subsidies.",
        "tell me about government subsidies": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations.",
        "government subsidies": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations.",
        "subsidies": "There are various government subsidies available for solar energy, including tax credits and rebates. Please check your local regulations.",
        "what is solar energy": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint.",
        "solar energy": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint.",
        "solar": "Solar energy is a renewable energy source that can help reduce your electricity bills and carbon footprint.",
    }

    # Check for exact matches first
    for key, response in responses.items():
        if key in message:
            return {"response": response}

    # Default response for unknown queries
    return {"response": "I'm here to help! What do you need?"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

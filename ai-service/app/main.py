from fastapi import FastAPI

from app.api.routes import router

app = FastAPI(
    title= "AI Business Assistant",
    description= "Servizione AI per l'analisi delle richieste commerciali",
    version="1.0.0"
)

app.include_router(router=router, prefix="/api")



@app.get("/")
async def root():
    return{
        "message" : "AI business is runnign"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": "ai-service"
    }
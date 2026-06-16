import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/ping', (req, res) => {
    res.status(200).send('pong');
});

export function startServer() {
    app.listen(PORT, () => {
        console.log(`🌐 Servidor Web Express rodando na porta ${PORT} (Health Check: /ping)`);
    });
}

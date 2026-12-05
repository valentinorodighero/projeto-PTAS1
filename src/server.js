import app from './app.js';
import 'dotenv/config';
import { conectar, desconectar } from './config/database.js';

const PORT = 3000;

app.listen(PORT, () =>{
    console.log(
        `Servidor ouvindo na porta: http://localhost:${PORT}`
    );
});


try {
  await conectar();
  console.log('Conectado ao MongoDB');
} catch (error) {
  console.error('Não foi possível conectar ao MongoDB. Verifique MONGODB_URI, MONGODB_DB_NAME e se o servidor está em execução.');
  console.error(error.message);
  process.exit(1);
}

async function encerrar() {
  servidor.close();
  await desconectar();
  process.exit(0);
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
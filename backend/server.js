import dotenv from 'dotenv';
import connectDB from './config/db.js';
import createApp from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = createApp();

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`DevTrack server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

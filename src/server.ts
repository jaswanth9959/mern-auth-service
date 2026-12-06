import app from "./app";
import { AppDataSource } from "./config/data-source";
import { Config } from "./config/index";
import logger from "./config/logger";

const startServer = async () => {
    const port = Config.PORT;

    try {
        await AppDataSource.initialize();
        logger.info("Database is connected");
        app.listen(port, () => {
            logger.info("Listining on port:", { port: port });
        });
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

void startServer();

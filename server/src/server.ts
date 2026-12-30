import env from "@/config/env";
import AppDataSrc from "@/config/db.conf";
import { createAppServer } from "@/app";

(async () => {
    try {
        await AppDataSrc.initialize();

        const { server } = createAppServer();
        server.listen(env.port, () => {
            console.log("App Started on ", env.port);
        });
    } catch (error) {
        console.error("Failed to start the server", error);
        process.exit(1);
    }
})();

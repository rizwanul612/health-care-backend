import app from "./app";
//import { envVars } from "./app/config/env";
import { seedSuperAdmin } from "./app/utils/seed";
import { envVers } from "./config/env";

const bootstrap = async() => {
    try {
        await seedSuperAdmin();
        app.listen(envVers.PORT, () => {
            console.log(`Server is running on http://localhost:${envVers.PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
}

bootstrap();
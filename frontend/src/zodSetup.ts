// Imported first: zod otherwise probes for eval, which the Content-Security-Policy reports and blocks.
import { z } from "zod";

z.config({ jitless: true });

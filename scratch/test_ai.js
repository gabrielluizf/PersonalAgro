import { analyzeCropImage } from '../src/services/ai.js';
import fs from 'fs';

async function run() {
    // Read any small image to test
    const buffer = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
    const mimeType = "image/png";
    const caption = "que praga é essa";
    
    console.log("Analyzing...");
    const result = await analyzeCropImage(buffer, mimeType, caption);
    console.log("Result:", result);
}
run();

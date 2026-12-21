import 'dotenv/config';

export const getEnvVariable = (key: string): string => {
    const value = process.env[key];
    return value !== undefined ? value : '';
}


export const getGeminiApiKey = () => {
    const values = {
        Gemini_ApiKey: getEnvVariable('GEMINI_API_KEY'),
        Gemini_AiModel: getEnvVariable('GEMINI_AI_MODEL'),
    }
    return values;
}


export default {
    getEnvVariable,
    getGeminiApiKey
}
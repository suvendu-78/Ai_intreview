const VOCALLAB_BASE_URL = process.env.VOCALLAB_BASE_URL || "https://api.vocallab.ai/api/v1";
const getVocalLabHeaders = () => {
    const apiKey = process.env.VOCALLAB_API_KEY;
    if (!apiKey) {
        throw new Error("VOCALLAB_API_KEY is missing in backend .env");
    }
    return {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
    };
};
// GET your available voices, including your saved voice clone
const getVocalLabVoices = async (req, res) => {
    try {
        const response = await fetch(`${VOCALLAB_BASE_URL}/voices`, {
            method: "GET",
            headers: getVocalLabHeaders(),
        });
        const data = await response.json();
        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: data?.error?.message || "Unable to get VocalLab voices",
            });
        }
        return res.status(200).json({
            success: true,
            voices: data.voices || [],
            total: data.total || 0,
        });
    }
    catch (error) {
        console.error("VocalLab voices error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Unable to load voices",
        });
    }
};
// Generate speech using your saved voice
const generateVocalLabSpeech = async (req, res) => {
    try {
        const { text } = req.body;
        const voiceId = process.env.voice_id || req.body.voice;
        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Speech text is required",
            });
        }
        if (text.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Text cannot exceed 2000 characters",
            });
        }
        if (!voiceId) {
            return res.status(400).json({
                success: false,
                message: "VocalLab voice ID is missing",
            });
        }
        const response = await fetch(`${VOCALLAB_BASE_URL}/tts`, {
            method: "POST",
            headers: getVocalLabHeaders(),
            body: JSON.stringify({
                text: text.trim(),
                voice: voiceId,
                model: "v-studio",
                format: "MP3",
                speed: 0.9,
            }),
        });
        const data = await response.json();
        if (!response.ok) {
            console.error("VocalLab API error:", data);
            return res.status(response.status).json({
                success: false,
                message: data?.error?.message || "VocalLab speech generation failed",
            });
        }
        let audioBase64 = data.audio_base64;
        // If the API did not return inline audio, download it from its stream URL.
        if (!audioBase64 && data.stream_url) {
            const audioResponse = await fetch(data.stream_url, {
                headers: getVocalLabHeaders(),
            });
            if (!audioResponse.ok) {
                throw new Error("Unable to download generated VocalLab audio");
            }
            const audioBuffer = await audioResponse.arrayBuffer();
            audioBase64 = Buffer.from(audioBuffer).toString("base64");
        }
        if (!audioBase64) {
            throw new Error("VocalLab did not return audio data");
        }
        return res.status(200).json({
            success: true,
            message: "Speech generated successfully",
            audioBase64,
            contentType: "audio/mpeg",
            pointsUsed: data.points_used,
        });
    }
    catch (error) {
        console.error("VocalLab TTS error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Speech generation failed",
        });
    }
};
export { getVocalLabVoices, generateVocalLabSpeech };
//# sourceMappingURL=voicecontrolller.js.map
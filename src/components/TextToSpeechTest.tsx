import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { speakText, stopSpeaking, type LanguageCode } from "@/utils/text-to-speech";

export default function TextToSpeechTest() {
  const [text, setText] = useState("Magandang umaga! Kamusta ka?");
  const [language, setLanguage] = useState<LanguageCode>("fil-PH");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState("");

  const handleSpeak = async () => {
    try {
      setError("");
      await speakText(text, {
        language,
        rate,
        pitch,
        volume,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to speak text");
    }
  };

  const handleStop = () => {
    stopSpeaking();
  };

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Text-to-Speech Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Text Input */}
        <div className="space-y-2">
          <Label htmlFor="text">Text to Speak</Label>
          <Input
            id="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to speak..."
          />
        </div>

        {/* Language Selection */}
        <div className="space-y-2">
          <Label htmlFor="language">Language</Label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-md border p-2"
          >
            <option value="fil-PH">Filipino</option>
            <option value="en-US">English (US)</option>
            <option value="ja-JP">Japanese</option>
            <option value="ko-KR">Korean</option>
            <option value="zh-CN">Chinese (Simplified)</option>
          </select>
        </div>

        {/* Rate Control */}
        <div className="space-y-2">
          <Label>Rate: {rate.toFixed(1)}</Label>
          <Slider
            value={[rate]}
            onValueChange={([value]) => setRate(value)}
            min={0.1}
            max={2}
            step={0.1}
          />
        </div>

        {/* Pitch Control */}
        <div className="space-y-2">
          <Label>Pitch: {pitch.toFixed(1)}</Label>
          <Slider
            value={[pitch]}
            onValueChange={([value]) => setPitch(value)}
            min={0.1}
            max={2}
            step={0.1}
          />
        </div>

        {/* Volume Control */}
        <div className="space-y-2">
          <Label>Volume: {volume.toFixed(1)}</Label>
          <Slider
            value={[volume]}
            onValueChange={([value]) => setVolume(value)}
            min={0}
            max={1}
            step={0.1}
          />
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          <Button onClick={handleSpeak}>Speak</Button>
          <Button variant="outline" onClick={handleStop}>
            Stop
          </Button>
        </div>

        {/* Error Display */}
        {error && <div className="mt-2 text-red-500">Error: {error}</div>}
      </CardContent>
    </Card>
  );
}

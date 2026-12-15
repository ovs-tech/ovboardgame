'use client';
// Đọc lời quản trò thành tiếng: ban đêm cả làng nhắm mắt nên chữ trên máy không đủ.
import { useEffect } from 'react';
import { isMuted } from '../../lib/feedback';

/** Máy không có giọng tiếng Việt thì trình duyệt tự bỏ qua hoặc đọc bằng giọng mặc định. */
export function useSay(text: string) {
  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!text || !speech || isMuted()) return;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = 'vi-VN';
    speech.cancel();
    speech.speak(line);
    return () => speech.cancel();
  }, [text]);
}

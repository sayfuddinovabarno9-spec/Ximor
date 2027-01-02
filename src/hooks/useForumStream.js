import { useEffect, useRef } from 'react';
import { onLiveUpdate } from '../utils/liveUpdates';

export function useForumStream(
  onNewTopic,
  onInit,
  onAnswer,
  onVote,
  onAccept,
  onAnswerVote,
  onTopicModeration,
  onAnswerModeration,
  onAnswerDeleted,
  onTopicUpdate,
  onTopicDeleted,
  onAnswerReply
) {
  const handlers = useRef({});
  handlers.current = {
    topic: onNewTopic,
    topicUpdate: onTopicUpdate,
    topicDeleted: onTopicDeleted,
    topicModeration: onTopicModeration,
    vote: onVote,
    accept: onAccept,
    answer: onAnswer,
    answerReply: onAnswerReply,
    answerVote: onAnswerVote,
    answerModeration: onAnswerModeration,
    answerDeleted: onAnswerDeleted,
  };
  const onInitRef = useRef(onInit);
  onInitRef.current = onInit;

  useEffect(() => {
    let active = true;
    let retry;
    const loadTopics = async () => {
      clearTimeout(retry);
      if (!onInitRef.current) return;
      try {
        const response = await fetch('/api/forum/topics');
        if (!response.ok) throw new Error(String(response.status));
        const topics = await response.json();
        if (active) onInitRef.current?.(topics);
      } catch {
        if (active) retry = setTimeout(loadTopics, 5000);
      }
    };
    loadTopics();
    const stop = onLiveUpdate((type, data) => {
      if (type === 'reload') loadTopics();
      else handlers.current[type]?.(data);
    });
    return () => { active = false; clearTimeout(retry); stop(); };
  }, []);
}

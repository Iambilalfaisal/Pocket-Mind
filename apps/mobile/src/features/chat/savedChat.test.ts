import { parseSavedChat } from './savedChat';

const valid = {
  mode: 'general',
  readAloud: true,
  messages: [
    { role: 'user', text: 'Hi' },
    { role: 'assistant', text: 'Hello' },
  ],
};

describe('parseSavedChat', () => {
  it('accepts a well-formed chat', () => {
    expect(parseSavedChat(valid)).toEqual(valid);
  });

  it('drops fields it does not know', () => {
    expect(parseSavedChat({ ...valid, extra: 1 })).toEqual(valid);
  });

  it.each([
    ['not an object', 'text'],
    ['null', null],
    ['unknown mode', { ...valid, mode: 'poetry' }],
    ['readAloud missing', { ...valid, readAloud: undefined }],
    ['messages not a list', { ...valid, messages: 'x' }],
    ['unknown role', { ...valid, messages: [{ role: 'system', text: 'x' }] }],
    ['message text missing', { ...valid, messages: [{ role: 'user' }] }],
  ])('rejects %s', (_name, raw) => {
    expect(parseSavedChat(raw)).toBeNull();
  });
});

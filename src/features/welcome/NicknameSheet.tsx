import { useState } from 'react';
import { Button } from '../../components/Button';
import { TextField } from '../../components/Field';
import { Sheet } from '../../components/Sheet';
import { NICKNAME_LENGTH } from '../../domain/praise';

interface NicknameSheetProps {
  nickname: string;
  /** The first time there is a "Skip" button. */
  first?: boolean;
  onSave: (nickname: string) => void;
  onClose: () => void;
}

export function NicknameSheet({ nickname, first = false, onSave, onClose }: NicknameSheetProps) {
  const [text, setText] = useState(nickname);
  return (
    <Sheet title={first ? 'Welcome to MRNY' : 'Nickname'} onClose={onClose}>
      <p>What should MRNY call you? It stays on this iPhone, and you can change it in Settings.</p>
      <form
        style={{ display: 'contents' }}
        onSubmit={(event) => {
          event.preventDefault();
          onSave(text);
        }}
      >
        <TextField
          label="Nickname"
          value={text}
          onChange={setText}
          maxLength={NICKNAME_LENGTH}
          autoComplete="nickname"
          autoCapitalize="words"
          enterKeyHint="done"
        />
        <Button variant="primary" onClick={() => onSave(text)} disabled={first && !text.trim()}>
          Save
        </Button>
      </form>
      {first && <Button onClick={onClose}>Skip</Button>}
    </Sheet>
  );
}

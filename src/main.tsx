import {
  ParagraphPlugin,
  Plate,
  PlateContent,
  PlateElement,
  createPlatePlugin,
  useEditorState,
  usePlateEditor,
} from 'platejs/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
  const editor = usePlateEditor({
    plugins: [ParagraphPlugin, PlaceholderPlugin],
    value: [
      {
        type: 'p',
        children: [{ type: 'placeholder', children: [{ text: 'placeholder text' }] }, { text: 'after' }],
      },
    ],
  });

  return (
    <Plate editor={editor}>
      <Explanation />
      <PlateContent style={{ width: 200, height: 200, border: '1px solid black' }} />
      <Debug />
    </Plate>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const PlaceholderPlugin = createPlatePlugin({
  key: 'placeholder',
  handlers: {
    onKeyDown: ({ editor, event }) => {
      if (event.key === 'Tab') {
        event.preventDefault();

        const self = editor.api.node({ match: (n) => n.type === 'placeholder' });

        if (self === undefined) return;

        const [, at] = self;
        const next = editor.api.next({ at });

        if (next === undefined) return;

        const [node, path] = next;
        const selection = { path: next[1], offset: 0 };

        console.log('Next node:', node);
        console.log('Next path:', path);
        console.log('Setting selection to:', JSON.stringify(editor.selection, null, 2));

        editor.tf.setSelection({ anchor: selection, focus: selection });
      }
    },
  },
  node: {
    isElement: true,
    isVoid: false,
    isInline: true,
    component: (props) => <PlateElement as="span" {...props} style={{ background: 'rgba(0, 0, 0, 0.2)' }} />,
  },
});

const Debug = () => {
  const state = useEditorState();

  return (
    <pre>
      Selection: <br />
      {JSON.stringify(state.selection, null, 2)}
    </pre>
  );
};

const Explanation = () => (
  <>
    <p>
      <b>Press tab to jump out of placeholder (gray area) and into next node.</b>
    </p>
    <p>In Firefox, selection and text is set and updated accordingly.</p>
    <p>
      In Chrome, selection is <b>locked</b> to start of next node, <em>even when typing further</em>, but the text
      appears inside the placeholder.
    </p>
    <p>
      Bonus: In Firefox you can select the right side of the placeholder (outside) by arrowing backwards, and the left
      side of the placeholder (inside) by arrowing forwards.
    </p>
    <p>In Chrome the caret will always be inside the placeholder, regardless of arrow direction.</p>
  </>
);

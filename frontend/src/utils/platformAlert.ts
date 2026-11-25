import { Alert as NativeAlert, Platform } from 'react-native';

type PlatformAlertButton = {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
};

export const Alert = {
  alert(title: string, message?: string, buttons?: PlatformAlertButton[]) {
    if (Platform.OS !== 'web') {
      NativeAlert.alert(title, message, buttons);
      return;
    }

    const description = message ? `${title}\n\n${message}` : title;

    if (!buttons?.length) {
      window.alert(description);
      return;
    }

    if (buttons.length === 1) {
      window.alert(description);
      buttons[0].onPress?.();
      return;
    }

    if (buttons.length === 2) {
      const cancelButton =
        buttons.find((button) => button.style === 'cancel') ?? buttons[0];
      const actionButton =
        buttons.find((button) => button !== cancelButton) ?? buttons[1];

      const confirmed = window.confirm(
        `${description}\n\n${actionButton.text ?? 'Continuar'}?`,
      );

      if (confirmed) {
        actionButton.onPress?.();
      } else {
        cancelButton.onPress?.();
      }
      return;
    }

    const backdrop = document.createElement('div');
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    const panel = document.createElement('div');
    const heading = document.createElement('h2');
    const text = document.createElement('p');
    const actions = document.createElement('div');

    Object.assign(backdrop.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '9999',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'rgba(16, 47, 64, 0.45)',
    });
    Object.assign(panel.style, {
      width: 'min(420px, 100%)',
      boxSizing: 'border-box',
      borderRadius: '16px',
      padding: '20px',
      background: '#FFFFFF',
      boxShadow: '0 12px 32px rgba(16, 47, 64, 0.25)',
      color: '#102F40',
      fontFamily:
        'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    });
    Object.assign(heading.style, {
      margin: '0 0 8px',
      fontSize: '18px',
    });
    Object.assign(text.style, {
      margin: '0 0 20px',
      lineHeight: '1.45',
      whiteSpace: 'pre-wrap',
    });
    Object.assign(actions.style, {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    });

    heading.textContent = title;
    text.textContent = message ?? '';
    panel.append(heading, text, actions);
    backdrop.append(panel);

    const close = () => {
      backdrop.remove();
    };

    buttons.forEach((button) => {
      const action = document.createElement('button');
      action.type = 'button';
      action.textContent = button.text ?? 'Opção';
      Object.assign(action.style, {
        minHeight: '44px',
        border: '0',
        borderRadius: '10px',
        padding: '10px 14px',
        cursor: 'pointer',
        fontSize: '15px',
        fontWeight: '600',
        background:
          button.style === 'cancel'
            ? '#E8EFF2'
            : button.style === 'destructive'
              ? '#D9534F'
              : '#50A9C3',
        color: button.style === 'cancel' ? '#102F40' : '#FFFFFF',
      });
      action.addEventListener('click', () => {
        close();
        button.onPress?.();
      });
      actions.append(action);
    });

    backdrop.addEventListener('click', (event) => {
      if (event.target !== backdrop) return;
      close();
      const cancelButton = buttons.find(
        (button) => button.style === 'cancel',
      );
      cancelButton?.onPress?.();
    });

    document.body.append(backdrop);
  },
};

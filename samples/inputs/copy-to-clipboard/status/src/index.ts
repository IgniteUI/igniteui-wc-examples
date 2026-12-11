import {
    defineComponents,
    IgcCopyToClipboardComponent
} from 'igniteui-webcomponents';
import 'igniteui-webcomponents/themes/light/bootstrap.css';
import './index.css';

defineComponents(IgcCopyToClipboardComponent);

export class CopyToClipboardStatus {
    constructor() {
        const errorCopy = document.getElementById('errorCopy') as IgcCopyToClipboardComponent;

        errorCopy.addEventListener('click', () => this.failNextCopy(), { capture: true });
    }

    private failNextCopy() {
        const clipboard = navigator.clipboard;
        const writeText = clipboard.writeText;

        clipboard.writeText = () => {
            clipboard.writeText = writeText;
            return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
        };
    }
}

new CopyToClipboardStatus();

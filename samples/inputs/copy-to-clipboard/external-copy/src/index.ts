import {
    defineComponents,
    IgcButtonComponent,
    IgcCardComponent,
    IgcCopyToClipboardComponent,
    IgcCopyToClipboardEventArgs,
    IgcIconComponent,
    registerIconFromText
} from 'igniteui-webcomponents';
import 'igniteui-webcomponents/themes/light/bootstrap.css';
import './index.css';

defineComponents(IgcButtonComponent, IgcCardComponent, IgcCopyToClipboardComponent, IgcIconComponent);

const copyIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>';
const doneIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>';

registerIconFromText('copy', copyIcon, 'material');
registerIconFromText('done', doneIcon, 'material');

export class CopyToClipboardExternalCopy {

    constructor() {
        var copyIcon = document.querySelector('igc-icon') as IgcIconComponent;
        var copyLabel = document.querySelector('#copyLabel') as HTMLSpanElement;
        const copyClipboard = document.querySelector('igc-copy-to-clipboard') as IgcCopyToClipboardComponent;

        copyClipboard.addEventListener('igcCopy', (event: CustomEvent<IgcCopyToClipboardEventArgs>) => {
            if (event.detail.status === 'success') {
                copyIcon.name = 'done';
                copyLabel.textContent = 'Copied';
                setTimeout(() => {
                    copyIcon.name = 'copy';
                    copyLabel.textContent = 'Copy link';
                }, 1000);
            }
        });
    }
}

new CopyToClipboardExternalCopy();

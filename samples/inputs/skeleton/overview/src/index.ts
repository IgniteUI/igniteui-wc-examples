import {
    defineComponents,
    IgcAvatarComponent,
    IgcButtonComponent,
    IgcCardComponent,
    IgcSkeletonComponent
} from 'igniteui-webcomponents';
import 'igniteui-webcomponents/themes/light/bootstrap.css';
import './index.css';

defineComponents(IgcAvatarComponent, IgcButtonComponent, IgcCardComponent, IgcSkeletonComponent);

const LOADING_TIME = 5000;

export class SkeletonOverview {
    private skeleton = document.querySelector('igc-skeleton') as IgcSkeletonComponent;
    private reloadButton = document.querySelector('#reloadButton') as IgcButtonComponent;
    private status = document.querySelector('#status') as HTMLElement;

    constructor() {
        this.reloadButton.addEventListener('click', () => this.load());
        this.load();
    }

    private load() {
        this.skeleton.loading = true;
        this.reloadButton.disabled = true;
        this.status.textContent = 'Loading the room details…';

        setTimeout(() => {
            this.skeleton.loading = false;
            this.reloadButton.disabled = false;
            this.status.textContent = 'Room details loaded';
        }, LOADING_TIME);
    }
}

new SkeletonOverview();

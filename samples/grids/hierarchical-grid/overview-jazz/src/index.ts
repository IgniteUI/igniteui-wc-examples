import 'igniteui-webcomponents-grids/grids/combined';
import {
    IgcCellTemplateContext,
    IgcColumnComponent,
    IgcHierarchicalGridComponent,
    IgcRowIslandComponent,
    SortingDirection
} from 'igniteui-webcomponents-grids/grids';
import {
    defineComponents,
    IgcAvatarComponent,
    IgcBadgeComponent,
    IgcChipComponent,
    IgcIconButtonComponent,
    IgcIconComponent,
    IgcInputComponent,
    IgcLinearProgressComponent,
    registerIconFromText
} from 'igniteui-webcomponents';
import { html } from 'lit-html';
import { JazzAlbum, JazzArtist, JazzSong, jazzArtists } from './JazzCatalogueData';
import 'igniteui-webcomponents-grids/grids/themes/light/bootstrap.css';
import 'igniteui-webcomponents/themes/light/bootstrap.css';
import './index.css';

defineComponents(IgcAvatarComponent, IgcBadgeComponent, IgcChipComponent, IgcIconButtonComponent, IgcIconComponent, IgcInputComponent, IgcLinearProgressComponent);

// The Material icons of the toolbar and the cell templates, as SVG; they take the colour of the text.
const icons: Record<string, string> = {
    album: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/></svg>',
    clear: '<svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    date_range: '<svg viewBox="0 0 24 24"><path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/></svg>',
    delete: '<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
    favorite: '<svg viewBox="0 0 24 24"><path d="m12 21.35-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    favorite_border: '<svg viewBox="0 0 24 24"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/></svg>',
    music_note: '<svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
    play_arrow: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    repeat: '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>',
    star_border: '<svg viewBox="0 0 24 24"><path d="m22 9.24-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>',
    star_half: '<svg viewBox="0 0 24 24"><path d="m22 9.24-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4V6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>'
};
for (const name of Object.keys(icons)) {
    registerIconFromText(name, icons[name], 'material');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The theme's colour variants of the style and award chips; Vocal Jazz and Nominated keep the default chip. */
const chipVariants: Record<string, IgcChipComponent['variant']> = {
    'Afro Jazz': 'warning',
    'Cool Jazz': 'primary',
    'Latin Jazz': 'danger',
    'Jazz Fusion': 'success',
    'Grammy winner': 'warning'
};

/** The theme's colour variants of the status and song type dots. */
const dotVariants: Record<string, IgcBadgeComponent['variant']> = {
    'On Tour': 'success',
    'In Studio': 'info',
    'On Break': 'warning',
    Vocal: 'success',
    Instrumental: 'info'
};

/** "Nov 5 – Dec 19, 2026"; the start takes its own year when the tour runs into the next one. */
function formatTourDates(start: Date, end: Date): string {
    const day = (date: Date) => `${MONTHS[date.getMonth()]} ${date.getDate()}`;
    const startYear = start.getFullYear() === end.getFullYear() ? '' : `, ${start.getFullYear()}`;
    return `${day(start)}${startYear} – ${day(end)}, ${end.getFullYear()}`;
}

/** "2.41M" from a million up, "984K" below. */
function formatListeners(listeners: number): string {
    return listeners >= 1e6 ? `${(listeners / 1e6).toFixed(2)}M` : `${Math.round(listeners / 1e3)}K`;
}

/** "+6.3% this month", and a minus sign, not a hyphen, for a fall. */
function formatListenersChange(change: number): string {
    return `${change < 0 ? '−' : '+'}${Math.abs(change).toFixed(1)}% this month`;
}

/** "18.4K" from a thousand up. */
function formatThousands(count: number): string {
    return count >= 1e3 ? `${(count / 1e3).toFixed(1)}K` : `${count}`;
}

/** "1 win", "3 wins". */
function formatCount(count: number, noun: string): string {
    return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function formatRating(rating: number): string {
    return rating.toFixed(1);
}

/** The five star icons of a rating in halves. */
function ratingStars(rating: number): string[] {
    return [1, 2, 3, 4, 5].map((star) => (rating >= star ? 'star' : rating >= star - 0.5 ? 'star_half' : 'star_border'));
}

/** "WK" for "Wanjiru Kamau". */
function initials(name: string): string {
    return name.split(' ').map((part) => part[0]).join('');
}

/** Shows the root rows whose artist name contains the text, in any case. */
function searchArtist(grid: IgcHierarchicalGridComponent, text: string): void {
    if (text) {
        grid.filter('Artist', text, grid.getColumnByName('Artist').filters.condition('contains'), true);
    } else {
        grid.clearFilter('Artist');
    }
}

/** Clicks and Space/Enter stay with the buttons, so the grid does not also select or expand the row. */
function keepFromGrid(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.key === ' ' || event.key === 'Enter') {
        event.stopPropagation();
    }
}

export class Sample {
    private grid: IgcHierarchicalGridComponent;

    /** The song shown as playing: Parade Rest, the first song of Second Line Sketches. */
    private playingSongId: number | null = 49;

    constructor() {
        const grid = this.grid = document.getElementById('grid') as IgcHierarchicalGridComponent;
        const albums = document.getElementById('albums') as IgcRowIslandComponent;
        const songs = document.getElementById('songs') as IgcRowIslandComponent;
        const column = (id: string) => document.getElementById(id) as IgcColumnComponent;
        const search = document.getElementById('artistSearch') as IgcInputComponent;
        const clearSearch = document.getElementById('clearSearch') as IgcIconButtonComponent;

        grid.data = jazzArtists;
        // Single sorting: sorting a column removes the sort of the one sorted before. Set before the
        // initial sort, because changing the sorting options clears the sort.
        for (const level of [grid, albums, songs]) {
            level.sortingOptions = { mode: 'single' };
        }
        grid.sortingExpressions = [{ fieldName: 'MonthlyListeners', dir: SortingDirection.Desc, ignoreCase: true }];

        const paginator = grid.querySelector('igc-paginator');
        paginator.selectOptions = [5, 10, 15, 25, 50];

        column('artist').bodyTemplate = this.artistTemplate;
        column('style').bodyTemplate = this.styleTemplate;
        column('status').bodyTemplate = this.statusTemplate;
        column('tourDates').bodyTemplate = this.tourDatesTemplate;
        column('grammyAwards').bodyTemplate = this.grammyAwardsTemplate;
        column('monthlyListeners').bodyTemplate = this.monthlyListenersTemplate;
        column('monthlyListeners').formatter = formatListeners;
        column('artistRating').bodyTemplate = this.ratingTemplate;
        column('artistRating').formatter = formatRating;
        column('artistActions').bodyTemplate = this.artistActionsTemplate;

        column('album').bodyTemplate = this.albumTemplate;
        column('released').pipeArgs = { format: 'MMM dd, yyyy' };
        column('award').bodyTemplate = this.awardTemplate;
        column('albumDuration').formatter = (minutes: number) => `${minutes} min`;
        column('albumRating').bodyTemplate = this.ratingTemplate;
        column('albumRating').formatter = formatRating;
        column('format').bodyTemplate = this.formatTemplate;
        column('price').formatter = (price: number, album: JazzAlbum) => `${album.Format.includes(',') ? 'from ' : ''}€${price.toFixed(2)}`;
        column('sold').formatter = formatThousands;
        column('albumActions').bodyTemplate = this.albumActionsTemplate;

        column('number').formatter = (trackNumber: number) => `#${trackNumber}`;
        column('title').bodyTemplate = this.titleTemplate;
        column('type').bodyTemplate = this.typeTemplate;
        column('songDuration').formatter = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
        column('recorded').pipeArgs = { format: 'MMM dd, yyyy' };
        column('popularity').bodyTemplate = this.popularityTemplate;
        column('popularity').formatter = (popularity: number) => `${popularity}%`;
        column('songRating').bodyTemplate = this.ratingTemplate;
        column('songRating').formatter = formatRating;
        column('likes').bodyTemplate = this.likesTemplate;
        column('likes').formatter = formatThousands;
        column('play').bodyTemplate = this.playTemplate;

        search.addEventListener('igcInput', () => {
            clearSearch.hidden = !search.value;
            searchArtist(grid, search.value);
        });
        clearSearch.addEventListener('click', () => {
            search.value = '';
            clearSearch.hidden = true;
            searchArtist(grid, '');
            search.focus();
        });
    }

    public artistTemplate = ({ cell }: IgcCellTemplateContext) => {
        const artist: JazzArtist = cell.row.data;
        return html`
            <div class="artist">
                ${artist.Photo
                    ? html`<igc-avatar class="artist__avatar" shape="circle" src=${artist.Photo} alt=""></igc-avatar>`
                    : html`<igc-avatar class="artist__avatar" shape="circle" initials=${initials(artist.Artist)} aria-hidden="true"></igc-avatar>`}
                <div class="artist__text">
                    <span class="artist__name">${artist.Artist}</span>
                    <span class="artist__instrument">${artist.Instrument}</span>
                </div>
            </div>
        `;
    };

    public styleTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <igc-chip class="style-chip" .variant=${chipVariants[cell.value]} outlined tabindex="-1">${cell.value}</igc-chip>
    `;

    public statusTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="status">
            <igc-badge class="status__dot" .variant=${dotVariants[cell.value]} dot aria-hidden="true"></igc-badge>
            <span class="status__text">${cell.value}</span>
        </div>
    `;

    public tourDatesTemplate = ({ cell }: IgcCellTemplateContext) => {
        const artist: JazzArtist = cell.row.data;
        return artist.TourStart && artist.TourEnd
            ? html`
                <div class="tour-dates">
                    <igc-icon name="date_range" collection="material" aria-hidden="true"></igc-icon>
                    <span>${formatTourDates(artist.TourStart, artist.TourEnd)}</span>
                </div>
            `
            : html`<span class="tour-dates tour-dates--none">No dates announced</span>`;
    };

    public grammyAwardsTemplate = ({ cell }: IgcCellTemplateContext) => {
        const artist: JazzArtist = cell.row.data;
        return html`
            <div class="two-lines">
                <span class="two-lines__primary">${formatCount(artist.GrammyWins, 'win')}</span>
                <span class="two-lines__secondary">${formatCount(artist.GrammyNominations, 'nomination')}</span>
            </div>
        `;
    };

    public monthlyListenersTemplate = ({ cell }: IgcCellTemplateContext) => {
        const artist: JazzArtist = cell.row.data;
        return html`
            <div class="two-lines">
                <span class="two-lines__primary">${formatListeners(artist.MonthlyListeners)}</span>
                <span class="two-lines__secondary">${formatListenersChange(artist.ListenersChange)}</span>
            </div>
        `;
    };

    public ratingTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="rating" role="img" aria-label=${`Rated ${formatRating(cell.value)} out of 5`}>
            ${ratingStars(cell.value).map((star) => html`<igc-icon class="rating__star" data-star=${star} name=${star} collection="material"></igc-icon>`)}
            <span class="rating__value" aria-hidden="true">${formatRating(cell.value)}</span>
        </div>
    `;

    public artistActionsTemplate = ({ cell }: IgcCellTemplateContext) => {
        const row = cell.row;
        const artist: JazzArtist = row.data;
        return html`
            <div class="actions" @click=${keepFromGrid} @keydown=${keepFromGrid}>
                <igc-icon-button
                    class="actions__favorite"
                    variant="flat"
                    name=${artist.Favorite ? 'favorite' : 'favorite_border'}
                    collection="material"
                    aria-label=${`Favorite ${artist.Artist}`}
                    aria-pressed=${artist.Favorite}
                    @click=${() => this.toggleFavorite(row.grid, row.key, artist)}>
                </igc-icon-button>
                <igc-icon-button
                    variant="flat"
                    name="delete"
                    collection="material"
                    aria-label=${`Delete ${artist.Artist}`}
                    @click=${() => row.grid.deleteRow(row.key)}>
                </igc-icon-button>
            </div>
        `;
    };

    public albumTemplate = ({ cell }: IgcCellTemplateContext) => {
        const album: JazzAlbum = cell.row.data;
        return html`
            <div class="album">
                ${album.Cover
                    ? html`<igc-avatar class="album__cover" shape="rounded" src=${album.Cover} alt=""></igc-avatar>`
                    : html`<igc-avatar class="album__cover" shape="rounded" aria-hidden="true"><igc-icon name="album" collection="material"></igc-icon></igc-avatar>`}
                <div class="album__text">
                    <span class="album__name">${album.Album}</span>
                    <span class="album__label">${album.Label}</span>
                </div>
            </div>
        `;
    };

    public awardTemplate = ({ cell }: IgcCellTemplateContext) => cell.value
        ? html`
            <igc-chip class="award-chip" data-award=${cell.value} .variant=${chipVariants[cell.value]} outlined tabindex="-1">
                <igc-icon slot="prefix" name="star" collection="material" aria-hidden="true"></igc-icon>
                ${cell.value}
            </igc-chip>
        `
        : html`<span class="award--none">No awards</span>`;

    public formatTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="format-chips">
            ${(cell.value as string).split(', ').map((format) => html`<igc-chip class="format-chip" tabindex="-1">${format}</igc-chip>`)}
        </div>
    `;

    public albumActionsTemplate = ({ cell }: IgcCellTemplateContext) => {
        const row = cell.row;
        const album: JazzAlbum = row.data;
        return html`
            <div class="actions" @click=${keepFromGrid} @keydown=${keepFromGrid}>
                <igc-icon-button
                    class="actions__favorite"
                    variant="flat"
                    name=${album.Favorite ? 'favorite' : 'favorite_border'}
                    collection="material"
                    aria-label=${`Favorite ${album.Album}`}
                    aria-pressed=${album.Favorite}
                    @click=${() => this.toggleFavorite(row.grid, row.key, album)}>
                </igc-icon-button>
                <igc-icon-button variant="flat" name="share" collection="material" aria-label=${`Share ${album.Album}`}></igc-icon-button>
            </div>
        `;
    };

    public titleTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="song-title">
            <igc-icon name="music_note" collection="material" aria-hidden="true"></igc-icon>
            <span class="song-title__text">${cell.value}</span>
        </div>
    `;

    public typeTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="status">
            <igc-badge class="status__dot" .variant=${dotVariants[cell.value]} dot aria-hidden="true"></igc-badge>
            <span class="status__text">${cell.value}</span>
        </div>
    `;

    public popularityTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <igc-linear-progress
            class="popularity"
            value=${cell.value}
            hide-label
            animation-duration="0"
            aria-label=${`Popularity ${cell.value}%`}>
        </igc-linear-progress>
    `;

    public likesTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="likes">
            <igc-icon name="favorite" collection="material" aria-hidden="true"></igc-icon>
            <span>${formatThousands(cell.value)}</span>
        </div>
    `;

    public playTemplate = ({ cell }: IgcCellTemplateContext) => {
        const row = cell.row;
        const song: JazzSong = row.data;
        const playing = song.ID === this.playingSongId;
        return html`
            <div class="actions" @click=${keepFromGrid} @keydown=${keepFromGrid}>
                <igc-icon-button
                    variant="flat"
                    name=${playing ? 'pause' : 'play_arrow'}
                    collection="material"
                    aria-label=${`${playing ? 'Pause' : 'Play'} ${song.Title}`}
                    @click=${() => this.togglePlay(row.grid, song)}>
                </igc-icon-button>
                <igc-icon-button variant="flat" name="repeat" collection="material" aria-label=${`Repeat ${song.Title}`}></igc-icon-button>
            </div>
        `;
    };

    /** Marks or unmarks an artist or an album as a favorite. */
    private toggleFavorite(grid: any, key: number, record: JazzArtist | JazzAlbum): void {
        grid.updateRow({ Favorite: !record.Favorite }, key);
    }

    /** Plays the song, or pauses it when it is the one playing. */
    private togglePlay(grid: any, song: JazzSong): void {
        this.playingSongId = this.playingSongId === song.ID ? null : song.ID;
        grid.markForCheck();
    }
}

new Sample();

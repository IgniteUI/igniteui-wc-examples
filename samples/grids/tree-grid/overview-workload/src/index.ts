import 'igniteui-webcomponents-grids/grids/combined';
import {
    IgcCellTemplateContext,
    IgcColumnComponent,
    IgcColumnExportingEventArgs,
    IgcExporterEventArgs,
    IgcGridEditEventArgs,
    IgcGridToolbarExporterComponent,
    IgcPaginatorComponent,
    IgcRowType,
    IgcTreeGridComponent,
    SortingDirection
} from 'igniteui-webcomponents-grids/grids';
import {
    defineComponents,
    IgcAvatarComponent,
    IgcBadgeComponent,
    IgcChipComponent,
    IgcIconButtonComponent,
    IgcIconComponent,
    IgcLinearProgressComponent,
    registerIconFromText
} from 'igniteui-webcomponents';
import { html } from 'lit-html';
import { teamWorkload, WorkloadItem } from './TeamWorkloadData';
import icons from './TeamWorkloadIcons.json';
import 'igniteui-webcomponents-grids/grids/themes/light/bootstrap.css';
import 'igniteui-webcomponents/themes/light/bootstrap.css';
import './index.css';

defineComponents(IgcAvatarComponent, IgcBadgeComponent, IgcChipComponent, IgcIconButtonComponent, IgcIconComponent, IgcLinearProgressComponent);

// The icons of the cell templates, registered from SVG text in their own collection.
for (const [name, svg] of Object.entries(icons)) {
    registerIconFromText(name, svg, 'team-workload');
}

type RatingStar = 'full' | 'half' | 'empty';

/** "1 team", "3 teams". */
function formatCount(count: number, noun: string): string {
    return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

/** Sums up one of the members' own values. */
function sum(members: WorkloadItem[], field: 'Allocated' | 'Capacity' | 'Tasks' | 'Performance'): number {
    return members.reduce((total, member) => total + (member[field] ?? 0), 0);
}

/**
 * Fills in what the grid shows but the data leaves out: the workload and status of every row, and the
 * allocated hours, capacity, tasks, performance and member count of each team and department, from the
 * members under it. Runs when the data loads and again after an edit or a delete.
 */
function updateTotals(items: WorkloadItem[]): WorkloadItem[] {
    // Returns the members under a row, or the row itself when it is a member.
    const update = (item: WorkloadItem): WorkloadItem[] => {
        const children = items.filter((child) => child.ParentID === item.ID);
        const members = item.Role ? [item] : children.flatMap(update);
        if (!item.Role) {
            item.Allocated = sum(members, 'Allocated');
            item.Capacity = sum(members, 'Capacity');
            item.Tasks = sum(members, 'Tasks');
            item.Performance = members.length ? Math.round((sum(members, 'Performance') / members.length) * 10) / 10 : 0;
            const memberCount = formatCount(members.length, 'member');
            item.Details = item.ParentID === -1 ? `${formatCount(children.length, 'team')} · ${memberCount}` : memberCount;
        }
        item.Workload = item.Capacity ? Math.round(((item.Allocated ?? 0) / item.Capacity) * 100) : 0;
        item.Status = item.Workload > 100 ? 'Overloaded' : item.Workload >= 85 ? 'At capacity' : 'Available';
        return members;
    };
    items.filter((item) => item.ParentID === -1).forEach(update);
    return items;
}

function formatHours(hours: number): string {
    return `${hours} h`;
}

function formatPercent(percent: number): string {
    return `${percent}%`;
}

function formatRating(rating: number): string {
    return rating.toFixed(1);
}

function formatWeeklyHours(hours: number[]): string {
    return hours.join(', ');
}

/** The five stars of a rating rounded to a half. */
function ratingStars(rating: number): RatingStar[] {
    const halves = Math.round(rating * 2) / 2;
    return [1, 2, 3, 4, 5].map((star) => (halves >= star ? 'full' : halves >= star - 0.5 ? 'half' : 'empty'));
}

/** A bar's height in percent of the chart, which shows 0 to 150 % of the row's capacity. */
function barHeight(hours: number, capacity: number): number {
    return capacity ? (Math.min(hours / capacity, 1.5) / 1.5) * 100 : 0;
}

function weeklyHoursLabel(hours: number[]): string {
    return `Hours worked in the last 12 weeks: ${hours.join(', ')}`;
}

/** Clicks and Space/Enter stay with the buttons, so the grid does not also select the row or edit its active cell. */
function keepFromGrid(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.key === ' ' || event.key === 'Enter') {
        event.stopPropagation();
    }
}

export class Sample {
    private grid: IgcTreeGridComponent;

    constructor() {
        const grid = this.grid = document.getElementById('grid') as IgcTreeGridComponent;
        const column = (id: string) => document.getElementById(id) as IgcColumnComponent;
        const paginator = grid.querySelector('igc-paginator') as IgcPaginatorComponent;
        const exporter = document.getElementById('exporter') as IgcGridToolbarExporterComponent;

        grid.data = updateTotals(teamWorkload);
        // Engineering (Backend and Frontend) and Design (Product Design) start expanded. The first team of
        // every other department shows its members as soon as its department is expanded.
        grid.expansionStates = new Map(
            ['Engineering', 'Backend', 'Frontend', 'Design', 'Product Design', 'Support', 'Growth', 'Enterprise',
                'Product Management', 'Accounting', 'Logistics', 'Talent', 'Compliance', 'IT Support']
                .map((name) => [teamWorkload.find((item) => item.Name === name)!.ID, true])
        );
        // Single sorting: sorting a column removes the sort of the one sorted before. Set before the
        // initial sort, because changing the sorting options clears the sort.
        grid.sortingOptions = { mode: 'single' };
        grid.sortingExpressions = [{ fieldName: 'Workload', dir: SortingDirection.Desc, ignoreCase: true }];
        paginator.selectOptions = [5, 10, 15, 25, 50];

        column('name').bodyTemplate = this.nameTemplate;
        column('status').bodyTemplate = this.statusTemplate;
        column('projects').bodyTemplate = this.projectsTemplate;
        column('workload').bodyTemplate = this.workloadTemplate;
        column('workload').formatter = formatPercent;
        column('allocated').formatter = formatHours;
        column('capacity').formatter = formatHours;
        column('weeklyHours').bodyTemplate = this.weeklyHoursTemplate;
        column('weeklyHours').formatter = formatWeeklyHours;
        column('performance').bodyTemplate = this.performanceTemplate;
        column('performance').formatter = formatRating;
        column('location').bodyTemplate = this.locationTemplate;
        column('actions').bodyTemplate = this.actionsTemplate;

        grid.addEventListener('columnInit', ({ detail }) => this.pinNameWhileWide(detail));
        grid.addEventListener('rowEditEnter', (event) => this.keepTotalsReadOnly(event));
        grid.addEventListener('rowEditDone', () => this.refreshTotals());
        exporter.addEventListener('exportStarted', this.excludeActions);
    }

    public nameTemplate = ({ cell }: IgcCellTemplateContext) => {
        const item: WorkloadItem = cell.row.data;
        return html`
            <div class="name">
                ${item.Photo
                    ? html`<igc-avatar class="name__avatar" shape="rounded" src=${item.Photo} alt="" aria-hidden="true"></igc-avatar>`
                    : html`
                        <igc-avatar class="name__avatar name__avatar--group" shape="rounded" aria-hidden="true">
                            <igc-icon class="name__icon" name=${item.Icon!} collection="team-workload"></igc-icon>
                        </igc-avatar>
                    `}
                <div class="name__text">
                    <span class="name__primary">${item.Name}</span>
                    <span class="name__secondary">${item.Role ?? item.Details}</span>
                </div>
            </div>
        `;
    };

    public statusTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="status">
            <igc-badge class="status__dot" data-status=${cell.value} dot outlined aria-hidden="true"></igc-badge>
            <span class="status__text">${cell.value}</span>
        </div>
    `;

    /**
     * Screen readers read the projects as one line of text. The chips only show them: they are inert, and their labels
     * are hidden as well, because Chrome still adds the text of an inert chip to the cell.
     */
    public projectsTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="projects">
            <span class="projects__text">${cell.value}</span>
            ${(cell.value as string).split(', ').map((project) => html`<igc-chip class="project-chip" outlined inert><span aria-hidden="true">${project}</span></igc-chip>`)}
        </div>
    `;

    public workloadTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="workload">
            <igc-linear-progress class="workload__bar" value=${cell.value} hide-label animation-duration="0" aria-hidden="true"></igc-linear-progress>
            <span class="workload__value">${formatPercent(cell.value)}</span>
        </div>
    `;

    public weeklyHoursTemplate = ({ cell }: IgcCellTemplateContext) => {
        const hours: number[] = cell.value;
        const capacity: number = cell.row.data.Capacity;
        return html`
            <div class="weekly-hours" role="img" aria-label=${weeklyHoursLabel(hours)}>
                ${hours.map((week) => html`<span class="weekly-hours__bar" style=${`height: ${barHeight(week, capacity)}%`}></span>`)}
            </div>
        `;
    };

    public performanceTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="rating" role="img" aria-label=${`Rated ${formatRating(cell.value)} out of 5`}>
            ${ratingStars(cell.value).map((star) => html`
                <span class="rating__star" data-star=${star}>
                    <igc-icon class="rating__outline" name="star_border" collection="team-workload"></igc-icon>
                    <igc-icon class="rating__fill" name="star" collection="team-workload"></igc-icon>
                </span>
            `)}
            <span class="rating__value" aria-hidden="true">${formatRating(cell.value)}</span>
        </div>
    `;

    public locationTemplate = ({ cell }: IgcCellTemplateContext) => html`
        <div class="location">
            <igc-icon class="location__icon" name="location_on" collection="team-workload" aria-hidden="true"></igc-icon>
            <span class="location__text">${cell.value}</span>
        </div>
    `;

    public actionsTemplate = ({ cell }: IgcCellTemplateContext) => {
        const row = cell.row;
        const item: WorkloadItem = row.data;
        return html`
            <div class="actions" @click=${keepFromGrid} @keydown=${keepFromGrid}>
                <igc-icon-button
                    variant="flat"
                    name="edit"
                    collection="team-workload"
                    ?disabled=${!item.Role}
                    aria-label=${`Edit ${item.Name}`}
                    @click=${() => this.editRow(row)}>
                </igc-icon-button>
                <igc-icon-button
                    variant="flat"
                    name="delete"
                    collection="team-workload"
                    aria-label=${`Delete ${item.Name}`}
                    @click=${() => this.deleteRow(row)}>
                </igc-icon-button>
            </div>
        `;
    };

    /**
     * Pins Name only while the grid is at least 600 px wide: on a narrower grid, such as on a phone, the pinned column
     * would leave no room to scroll the others into view. The first state is set as the column initializes, so that the
     * grid renders it from the start. After that, the pin changes only when the width crosses 600 px, so a pin or unpin
     * from the toolbar stays until then, and in the next frame, once the grid has taken its new width. It sets the
     * column that columnInit gives: after the toolbar has changed the column, the igc-column element ignores pinned.
     */
    private pinNameWhileWide(column: IgcColumnComponent): void {
        if (column.field !== 'Name') {
            return;
        }
        let wide = this.grid.offsetWidth >= 600;
        column.pinned = wide;
        new ResizeObserver(([entry]) => {
            const isWide = entry.contentRect.width >= 600;
            if (isWide !== wide) {
                wide = isWide;
                requestAnimationFrame(() => {
                    column.pinned = isWide;
                });
            }
        }).observe(this.grid);
    }

    /** Departments and teams show totals, so their rows don't enter edit mode (double click, Enter or F2). */
    private keepTotalsReadOnly({ detail }: CustomEvent<IgcGridEditEventArgs>): void {
        detail.cancel = !detail.rowData.Role;
    }

    /** Starts row editing in the first editable cell, the same as a double click on that cell. */
    private editRow(row: IgcRowType): void {
        const [column] = this.grid.visibleColumns
            .filter((c) => c.editable)
            .sort((a, b) => a.visibleIndex - b.visibleIndex);
        if (!column) {
            return;
        }
        // Activate the cell first, so that Tab, Enter and Escape work in the row as usual.
        this.grid.navigateTo(row.index, column.visibleIndex, ({ target }: { target: { activate(): void } }) => {
            target.activate();
            this.grid.getCellByKey(row.key, column.field).editMode = true;
        });
    }

    /** Deletes the row with the rows under it, and updates the totals above it. */
    private deleteRow(row: IgcRowType): void {
        this.grid.deleteRow(row.key);
        this.refreshTotals();
    }

    /** Recomputes the totals and binds the data again, so that sorting and filtering see the new values. */
    private refreshTotals(): void {
        this.grid.data = updateTotals([...this.grid.data]);
    }

    /** The Actions column holds only buttons, so it is left out of the exported file. */
    private excludeActions({ detail }: CustomEvent<IgcExporterEventArgs>): void {
        const exporter = detail.exporter as any;
        const columns = exporter.columnExporting.subscribe((column: IgcColumnExportingEventArgs) => {
            column.cancel = column.header === 'Actions';
        });
        const ended = exporter.exportEnded.subscribe(() => {
            columns.unsubscribe();
            ended.unsubscribe();
        });
    }
}

new Sample();

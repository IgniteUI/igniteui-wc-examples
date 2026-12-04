import { IgcLinearGaugeModule } from 'igniteui-webcomponents-gauges';
import { IgcLinearGaugeComponent } from 'igniteui-webcomponents-gauges';

import { ModuleManager } from 'igniteui-webcomponents-core';

import "./index.css";

ModuleManager.register(
    IgcLinearGaugeModule
);


export class Sample {

    private gauge: IgcLinearGaugeComponent

    constructor() {
        var gauge = this.gauge = document.getElementById('gauge') as IgcLinearGaugeComponent;


		
    }



}

new Sample();

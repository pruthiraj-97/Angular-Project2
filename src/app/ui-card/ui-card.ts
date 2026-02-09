import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-ui-card',
    templateUrl: './ui-card.html',
    styleUrls: ['./ui-card.css']
})
export class UiCard {
    @Input() padding: string = '1.5rem';
}

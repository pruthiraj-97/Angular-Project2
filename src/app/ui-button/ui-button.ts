import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-ui-button',
    templateUrl: './ui-button.html',
    styleUrls: ['./ui-button.css']
})
export class UiButton {
    @Input() variant: 'primary' | 'secondary' | 'danger' | 'ghost' = 'primary';
    @Input() type: 'button' | 'submit' = 'button';
    @Input() disabled = false;
    @Output() click = new EventEmitter<Event>();

    onClick(event: Event) {
        if (!this.disabled) {
            this.click.emit(event);
        }
    }
}

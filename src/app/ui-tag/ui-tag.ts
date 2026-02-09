import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-ui-tag',
    templateUrl: './ui-tag.html',
    styleUrls: ['./ui-tag.css']
})
export class UiTag {
    @Input() label = '';
    @Input() removable = false;
    @Input() clickable = false;
    @Output() remove = new EventEmitter<void>();
    @Output() click = new EventEmitter<MouseEvent>();

    onRemove(event: Event) {
        event.stopPropagation();
        this.remove.emit();
    }

    onClick(event: MouseEvent) {
        if (this.clickable) {
            this.click.emit(event);
        }
    }
}

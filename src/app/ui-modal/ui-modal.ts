import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-ui-modal',
    templateUrl: './ui-modal.html',
    styleUrls: ['./ui-modal.css']
})
export class UiModal {
    @Input() isOpen = false;
    @Input() title = '';
    @Input() width = '500px';
    @Output() close = new EventEmitter<void>();

    onOverlayClick(event: MouseEvent) {
        if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
            this.close.emit();
        }
    }
}

import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
    selector: 'app-ui-input',
    templateUrl: './ui-input.html',
    styleUrls: ['./ui-input.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => UiInput),
            multi: true
        }
    ],
    imports: [FormsModule]
})
export class UiInput implements ControlValueAccessor {
    @Input() label = '';
    @Input() placeholder = '';
    @Input() type: 'text' | 'textarea' | 'password' = 'text';
    @Input() rows = 3;

    value = '';
    onChange: any = () => { };
    onTouch: any = () => { };

    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouch = fn;
    }
    writeValue(obj: any): void {
        this.value = obj;
    }

    onInput(event: Event) {
        const val = (event.target as HTMLInputElement).value;
        this.value = val;
        this.onChange(val);
        this.onTouch();
    }
}

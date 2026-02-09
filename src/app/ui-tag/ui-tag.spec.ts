import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiTag } from './ui-tag';

describe('UiTag', () => {
    let component: UiTag;
    let fixture: ComponentFixture<UiTag>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [UiTag]
        }).compileComponents();

        fixture = TestBed.createComponent(UiTag);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});

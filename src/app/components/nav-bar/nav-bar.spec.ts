import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavBar } from './nav-bar';
import { ThemeService } from '../../services/theme-service';
import { LocaleService } from '../../services/locale-service';

describe('NavBar', () => {
  let component: NavBar;
  let fixture: ComponentFixture<NavBar>;
  let themeService: ThemeService;
  let localeService: LocaleService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavBar],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NavBar);
    component = fixture.componentInstance;
    themeService = TestBed.inject(ThemeService);
    localeService = TestBed.inject(LocaleService);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render theme toggle button', () => {
    const button = fixture.nativeElement.querySelector('button');
    expect(button).toBeTruthy();
  });

  it('should render language dropdown', () => {
    const select = fixture.nativeElement.querySelector('select');
    expect(select).toBeTruthy();
  });

  it('should have multiple locale options', () => {
    const options = fixture.nativeElement.querySelectorAll('select option');
    expect(options.length).toBeGreaterThanOrEqual(3);
  });

  it('should toggle theme when button is clicked', () => {
    const initialDark = themeService.isDark();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    expect(themeService.isDark()).toBe(!initialDark);
  });
});

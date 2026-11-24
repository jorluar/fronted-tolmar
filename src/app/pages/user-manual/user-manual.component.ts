import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-user-manual',
  templateUrl: './user-manual.component.html',
  styleUrls: ['./user-manual.component.scss']
})
export class UserManualComponent implements OnInit {
  pdfUrl: SafeResourceUrl;
  constructor(
    private sanitizer: DomSanitizer
  ) { 
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl('assets/manual.pdf');
  }

  ngOnInit(): void {
  }

}

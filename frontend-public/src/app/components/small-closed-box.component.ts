import { Component } from '@angular/core';

@Component({
  selector: 'app-small-closed-box',
  standalone: true,
  template: `
    <div class="box-container">
      <div class="box">
        <div class="face front"></div>
        <div class="face back"></div>
        <div class="face right"></div>
        <div class="face left"></div>
        <div class="face top"></div>
        <div class="face bottom"></div>
      </div>
    </div>
  `,
  styles: [`
    .box-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 300px;
      perspective: 1000px;
    }

    .box {
      width: 150px;
      height: 150px;
      position: relative;
      transform-style: preserve-3d;
      transform: rotateX(-20deg) rotateY(30deg);
      animation: rotate 10s infinite linear;
    }

    @keyframes rotate {
      from { 
        transform: rotateX(-20deg) rotateY(0deg); 
      }
      to { 
        transform: rotateX(-20deg) rotateY(360deg); 
      }
    }

    .face {
      position: absolute;
      width: 150px;
      height: 150px;
      background: rgba(139, 91, 255, 0.2);
      border: 2px solid rgba(139, 91, 255, 0.6);
      backdrop-filter: blur(10px);
      box-shadow: 0 0 20px rgba(139, 91, 255, 0.3);
    }

    .front  { 
      transform: translateZ(75px);
      background: rgba(139, 91, 255, 0.25);
    }
    
    .back   { 
      transform: rotateY(180deg) translateZ(75px);
      background: rgba(99, 228, 255, 0.15);
    }
    
    .right  { 
      transform: rotateY(90deg) translateZ(75px);
      background: rgba(139, 91, 255, 0.2);
    }
    
    .left   { 
      transform: rotateY(-90deg) translateZ(75px);
      background: rgba(139, 91, 255, 0.18);
    }
    
    .top    { 
      transform: rotateX(90deg) translateZ(75px);
      background: rgba(139, 91, 255, 0.3);
      border-color: rgba(139, 91, 255, 0.7);
    }
    
    .bottom { 
      transform: rotateX(-90deg) translateZ(75px);
      background: rgba(99, 228, 255, 0.1);
    }
  `]
})
export class SmallClosedBoxComponent {}

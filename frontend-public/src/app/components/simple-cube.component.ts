import { Component } from '@angular/core';

@Component({
  selector: 'app-simple-cube',
  standalone: true,
  template: `
    <div class="cube-container">
      <div class="cube">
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
    .cube-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
      perspective: 1000px;
    }

    .cube {
      width: 200px;
      height: 200px;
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
      width: 200px;
      height: 200px;
      border: 2px solid rgba(99, 228, 255, 0.5);
      background: rgba(99, 228, 255, 0.1);
      backdrop-filter: blur(10px);
      box-shadow: 0 0 20px rgba(99, 228, 255, 0.2);
    }

    .front  { 
      transform: translateZ(100px); 
      background: rgba(99, 228, 255, 0.15);
    }
    
    .back   { 
      transform: rotateY(180deg) translateZ(100px); 
      background: rgba(139, 91, 255, 0.15);
    }
    
    .right  { 
      transform: rotateY(90deg) translateZ(100px); 
      background: rgba(45, 212, 191, 0.15);
    }
    
    .left   { 
      transform: rotateY(-90deg) translateZ(100px); 
      background: rgba(43, 75, 255, 0.15);
    }
    
    .top    { 
      transform: rotateX(90deg) translateZ(100px); 
      background: rgba(255, 255, 255, 0.1);
    }
    
    .bottom { 
      transform: rotateX(-90deg) translateZ(100px); 
      background: rgba(0, 0, 0, 0.2);
    }
  `]
})
export class SimpleCubeComponent {}

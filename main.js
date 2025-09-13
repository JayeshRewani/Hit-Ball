const canvas = document.querySelector('canvas');
const scoreElement = document.getElementById('score');
const overScore = document.getElementById('gameOverScore');
const StartBtn = document.querySelector('.btn');
const Card = document.querySelector('.card-container');
console.log(scoreElement);
const context = canvas.getContext('2d')

canvas.width = innerWidth;
canvas.height = innerHeight;

class Player {

    constructor(x,y,radius,color){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
    }

    draw(){
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
        context.fillStyle = this.color
        context.fill()
    }    

}

class Projectiles{

    constructor(x, y, radius, color, velocity){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity
    }

    draw(){
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
        context.fillStyle = this.color
        context.fill()
    }

    update() {
        this.draw()
        this.x = this.x + this.velocity.x
        this.y = this.y + this.velocity.y
    }

}


class Enmey {

    constructor(x, y, radius, color, velocity){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity
    }

    draw(){
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
        context.fillStyle = this.color
        context.fill()
    }

    update() {
        this.draw()
        this.x = this.x + this.velocity.x
        this.y = this.y + this.velocity.y
    }

}

const friction = 0.98

class Particle {

    constructor(x, y, radius, color, velocity){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity
        this.alpha = 1
    }

    draw(){
        context.save()
        context.globalAlpha = this.alpha
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
        context.fillStyle = this.color
        context.fill()
        context.restore()
    }

    update() {
        this.draw()
        this.velocity.x *= friction
        this.velocity.y *= friction
        this.x = this.x + this.velocity.x
        this.y = this.y + this.velocity.y
        this.alpha -= 0.01
    }

}


const x = canvas.width/2
const y = canvas.height/2

let player = new Player(x,y,30,'white')


let projectiles = []
let enemies = []
let particles = []

function init() {
    player = new Player(x,y,30,'white')
    projectiles = []
    enemies = []
    particles = []
    Score = 0
    scoreElement.innerHTML = Score
    overScore.innerHTML = Score
}

addEventListener('click', (event) => {
    // console.log(projectiles)
    const angle = Math.atan2(event.clientY - canvas.height/2, event.clientX - canvas.width/2);
    const velocity = {
        x: Math.cos(angle) * 5,
        y: Math.sin(angle) * 5
    }

    projectiles.push(
        new Projectiles(
            canvas.width/2,
            canvas.height/2,
            5,
            'white',
            velocity
        )
    )
});

let animationId;
let Score = 0;

function animate(){

    animationId = requestAnimationFrame(animate)
    context.fillStyle = 'rgba(0,0,0,0.1)'
    context.fillRect(0, 0, canvas.width, canvas.height)

    player.draw();
    

    projectiles.forEach( (projectile,index) => {
        projectile.update();

        if(
            projectile.x + projectile.radius < 0 ||
            projectile.x - projectile.radius > canvas.width ||
            projectile.y + projectile.radius < 0 ||
            projectile.y - projectile.radius > canvas.height
        ){
            setTimeout(() => {
                projectiles.splice(index,1)
            },0)
        }

    });

    particles.forEach((particle,index) => {
        if(particle.alpha <= 0){
            particles.splice(index,1)
        }else{
            particle.update()
        }
    })

    enemies.forEach( (enmey,index) => {
        enmey.update();

        projectiles.forEach((projectile,projectileIndex) => {
           const distance = Math.hypot(projectile.x - enmey.x, projectile.y - enmey.y);

           if(distance - enmey.radius - projectile.radius < 1) {

                for(let i = 0; i < enmey.radius * 2 ; i++){
                     particles.push(
                        new Particle(
                            projectile.x,
                            projectile.y,
                            Math.random() * 2,
                            enmey.color,
                            {
                                x: (Math.random() - 0.5) * (Math.random() * 6),
                                y: (Math.random() - 0.5) * (Math.random() * 6)
                            }
                        )
                    )
                }

                if( enmey.radius - 10 > 10){

                    // increse the scoreElement
                    Score += 20
                    scoreElement.innerHTML = Score

                    gsap.to(enmey,{
                        radius: enmey.radius - 10
                    })
                    setTimeout(() => {
                        projectiles.splice(projectileIndex,1)
                    },0);

                } else {

                    Score += 40
                    scoreElement.innerHTML = Score

                     setTimeout(()=>{
                      enemies.splice(index,1);
                      projectiles.splice(projectileIndex,1)
                    },0);

                }
               
           }

        });

        

        const distance = Math.hypot(player.x - enmey.x, player.y - enmey.y);

        // end game
        if( distance - enmey.radius - player.radius < 1) {
            cancelAnimationFrame(animationId)
            Card.style.display = 'block'
            overScore.innerHTML = Score
        }
    })

}

function spwanEnemies(){
    setInterval( () => {
        const radius = Math.random() * (30 - 4) + 4
        let x;
        let y;
        if( Math.random() < 0.5){
            x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius;
            y = Math.random() * canvas.height
        } else {
            y = Math.random() < 0.5 ? 0 - radius : canvas.height  + radius
            x = Math.random() * canvas.width
        }
        
        const color =  `hsl(${Math.random() * 360}, 50%, 50%)`

        const angle = Math.atan2(canvas.height/2 - y, canvas.width/2 - x)

        const velocity = {
            x: Math.cos(angle),
            y: Math.sin(angle)
        }

        enemies.push( new Enmey(x, y, radius, color, velocity) )
    }, 1000)
}



StartBtn.addEventListener('click',(e) => {
    init()
    animate()
    spwanEnemies()
    Card.style.display = 'none'
})
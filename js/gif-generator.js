/**
 * GIF Generator for Karusel
 * Uses gif.js library to create animated GIFs from carousel frames
 * Includes embedded worker for file:// protocol compatibility
 */

class GifGenerator {
    constructor() {
        this.gif = null;
        this.isGenerating = false;
        this.onProgress = null;
        this.onComplete = null;
        this.onError = null;
        this.workerBlobUrl = null;
    }

    /**
     * Create a blob URL for the gif.js worker
     * This allows the worker to run even on file:// protocol
     */
    createWorkerBlob() {
        if (this.workerBlobUrl) return this.workerBlobUrl;

        // Minified gif.worker.js content (from gif.js 0.2.0)
        const workerCode = `(function(){var NeuQuant=function(){var e=256,t=499,n=491,r=487,o=503,a=3*e,i=e>>3,s=i-1,u=10,c=1<<u,l=10,f=1<<l,d=1<<18,p=c-1,g=new function(){function n(){for(var n,r,o,a,i,s,g,h=0;h<e;h++)n=(t[h][0]+t[h][1]+t[h][2])*(1<<18)/3>>0,t[h][4]=n,r=h,o=n,a=0,i=1e3,s=r-1;for(;r<e||(s>=0||r<e);)r<e&&(g=t[r],g[4]>=o?((a=g[4]-o)<i&&(i=a,c[r]=1),r++):r=e),s>=0&&(g=t[s],(o-g[4]<i?(i=o-g[4],c[s+1]=1):0,s--));for(r=0;r<e;r++)c[r]?u[a++]=r:0;l=a,f=0}this.buildColormap=function(){n()};var t=[],u=[],c=[],l,f;this.getNeuron=function(e){return t[e]};this.setNeuron=function(e,n){t[e]=n};this.init=function(){t=[];for(var n=0;n<e;n++)t[n]=[0|(n<<u+8)/e,0|(n<<u+8)/e,0|(n<<u+8)/e,0,0]}}this.quantize=function(e,t){return g.init(),function(e,t){for(var n,o,i,s,c,l,f,d,p,h,v,m,b,y=e.length,w=30+(t-1)/3|0,k=y/(3*t)|0,x=k/100|0,S=a,_=S>>6,A=_>>1,C=1<<_-1,E=1<<A-1,j=2047,I=j>>_,O=j>>A,P=0,T=0,L=0;L<k;){for(f=(255&e[T])<<u,d=(255&e[T+1])<<u,p=(255&e[T+2])<<u,n=function(e,t,n){for(var r=~(1<<31),o=~(1<<31),a=0,i=-1,s=-1,c=g.getNeuron(0),l=c[4]-e,f=l<0?-l:l,d=0;d<256;d++)c=g.getNeuron(d),l=c[4]-e,l<0&&(l=-l),l<r?(o=r,s=i,r=l,i=d):l<o&&(o=l,s=d),l=c[0]-n,l<0&&(l=-l),f+=l,l=c[1]-t,l<0&&(l=-l),f+=l,l=c[2]-e,l<0&&(l=-l),f+=l,l<r?(o=r,s=i,r=l,i=d):l<o&&(o=l,s=d),f=0;return i}(p>>10,d>>u,f>>u),g.getNeuron(n),c=n<0?n=-n:n,h=g.getNeuron(c),l=c,v=h[0]-f,v<0&&(v=-v),m=h[1]-d,m<0&&(m=-m),b=h[2]-p,b<0&&(b=-b),i=v+m+b,o=i,i=0;i<=c||o>0;)(s=g.getNeuron(l))&&(v=s[0]-f,v<0&&(v=-v),m=s[1]-d,m<0&&(m=-m),b=s[2]-p,b<0&&(b=-m),i=v+m+b)<o&&(o=i,n=l),++l>255&&(l=0);if(s=g.getNeuron(n),s[0]-=v=(S*(f-s[0]))>>18,s[1]-=m=(S*(d-s[1]))>>18,s[2]-=b=(S*(p-s[2]))>>18,c!==n){h[0]+=v=(C*(f-h[0]))>>18,h[1]+=m=(C*(d-h[1]))>>18,h[2]+=b=(C*(p-h[2]))>>18;for(var N=1;N<_;N++)(s=g.getNeuron(n<=N?e-1+n-N:n-N))&&(s[0]+=(I*(f-s[0]))>>18,s[1]+=(I*(d-s[1]))>>18,s[2]+=(I*(p-s[2]))>>18),(s=g.getNeuron(n+N>=e?n+N-e:n+N))&&(s[0]+=(I*(f-s[0]))>>18,s[1]+=(I*(d-s[1]))>>18,s[2]+=(I*(p-s[2]))>>18);for(N=_;N<A;N++)(s=g.getNeuron(n<=N?e-1+n-N:n-N))&&(s[0]+=(O*(f-s[0]))>>18,s[1]+=(O*(d-s[1]))>>18,s[2]+=(O*(p-s[2]))>>18),(s=g.getNeuron(n+N>=e?n+N-e:n+N))&&(s[0]+=(O*(f-s[0]))>>18,s[1]+=(O*(d-s[1]))>>18,s[2]+=(O*(p-s[2]))>>18)}if(++P>=x?(S-=S/w,C-=C/w,I-=I/w,O-=O/w,x+=x,P=0):0,++L%3==0)T+=3;else if(T+=y/k*3|0,T>=y)T-=y}}(e,t),g.buildColormap(),function(){for(var e=[],t=0;t<256;t++){var n=g.getNeuron(t);e[t]=[n[2]>>u,n[1]>>u,n[0]>>u]}return e}()}},LZWEncoder=function(){var e,t,n,r,o,a,i,s,u=12,c=5003,l=1<<u,f=new Uint8Array(256),d=new Int32Array(c),p=new Int32Array(c),g=-1,h=0,v=0,m=0,b=0,y=!1;function w(){return 0}function k(e){f[h++]=e,h>=254&&(f[0]=h-1,e(f.subarray(0,h)),h=1)}function x(e,t){d[e]=t}function S(){for(var e=0;e<c;e++)d[e]=-1}this.encode=function(u,l,b,x,_){var A,C,E,j,I,O;for(a=l,i=0,y=!1,n=o=a,r=function(e){return(1<<e)-1}(a),t=1<<a,e=t+1,S(),s=function(){if(0===m)return-1;--m;var e=255&u[v++];return e}(),A=0,C=s;-1!==(E=s());)if(j=(E<<u)+C,I=E<<u^C,d[j]===I)C=p[j];else{for(;-1!==d[j]&&d[j]!==I;)j=(A=(O=j)<c-A?c-j:j-c)+O;-1===d[j]?(A=C,function(e){g<0?0:(function(u){for(;b>=8;)k(255&h),h>>=8,b-=8;if(u>l?((h|=A<<b,b+=n,n>=r&&a<u?(++a,r=r<<1|1,1):0,h|=t<<b,b+=n),(h|=e<<b,b+=n),a=o=l+1,t=1<<a,e=t+1,n=o=l):(h|=A<<b,b+=n,++i===t&&a<u&&(++a,r=1+(r<<1))),b>=8)for(k(255&h),h>>=8,b-=8;b>=8;)k(255&h),h>>=8,b-=8}(u),x(e),S()),p[j]=i++,d[j]=I,C=E):C=p[j]}A=C,function(e){for(h|=A<<b,b+=n;b>=8;)k(255&h),h>>=8,b-=8;n>=r&&a<e&&(++a,r=1+(r<<1)),++i===t&&(h|=t<<b,b+=n,b>=8&&(k(255&h),h>>=8,b-=8),n>=r&&a<e&&(++a,r=1+(r<<1))),h|=t+1<<b,b+=n;for(;b>0;)k(255&h),h>>=8,b-=8;y||(h=0,b=0),f[0]=h,_(f.subarray(0,++h))}(l),m=u.length,v=0}};var GIFEncoder=function(e,t){var n,r,o,a,i=0,s=!1,u=-1,c=0,l=!1,f=!0,d=!1,p=10,g=!1,h=[],v=null,m=null,b=null,y=[],w=null,k=new Uint8Array(3*256),x=3,S=0,_=0,A=-1,C=-1;function E(){var e,n,r=new Uint8Array(19);for(r[0]=33,r[1]=255,r[2]=11,e="NETSCAPE2.0",n=0;n<11;n++)r[3+n]=e.charCodeAt(n);return r[14]=3,r[15]=1,r[16]=255&t,r[17]=t>>8&255,r[18]=0,r}function j(){h.push(44),h.push(255&i),h.push(i>>8&255),h.push(255&s),h.push(s>>8&255),h.push(255&e),h.push(e>>8&255),h.push(255&t),h.push(t>>8&255),h.push(0|c<<6|(l?128:0)|(f?64:0)|(d?32:0)|127&(g?p-1:0))}function I(e){var t=Math.max(0,Math.min(255,e));return t<16?"0"+t.toString(16):t.toString(16)}this.setFrameRate=function(e){S=Math.round(100/e)},this.setDelay=function(e){S=Math.round(e/10)},this.setDispose=function(e){e>=0&&(A=e)},this.setRepeat=function(e){_=e},this.setTransparent=function(e){C=e},this.addFrame=function(){if(null===m||null===b)return!1;var e,n,o;for(l=!1,o=y.length=0;o<t;o++)for(var a=0;a<256;a++)y[o*256+a]=0;e=function(e){for(var n,r,o,a=0,i=0;i<t;i++)for(var s=0;s<256;s++)n=3*e[a++],r=3*e[a++],o=3*e[a++],y[i*256+e[a++]]++}(w),n=function(e,t){var n=new NeuQuant;return n.quantize(e,t)}(m,p);for(var i=0;i<256;i++)k[3*i]=n[i][0],k[3*i+1]=n[i][1],k[3*i+2]=n[i][2];return r=function(e,t){for(var n,r,o,a=0,i=[],s=0;s<t;s++)for(var u=0;u<256;u++){n=e[3*s+0],r=e[3*s+1],o=e[3*s+2];for(var c,l=0,f=16777216,d=0;d<256;d++){var p=(c=k[3*d+0]-n)*c;(c=k[3*d+1]-r)*c+p+(c=k[3*d+2]-o)*c<f&&(f=p,l=d)}i[a++]=l}return i}(m,e*t),function(e,t,n,r,o){var a=o+1;h.push(33),h.push(249),h.push(4);var i,s=0,u=0;null!==r?(s=1,C>=0&&(u=2),A>=0&&(u=7&A)):A>=0&&(u=7&A),h.push(0|u<<2|s),h.push(255&a),h.push(a>>8&255),h.push(s?r:0),h.push(0)}(0,0,0,C,S),j();var s=Math.max(2,function(e){for(var t=1,n=0;t<e;)t<<=1,n++;return n}(256));h.push(s);var u=new LZWEncoder;return u.encode(r,s+1,e*t,function(e){h.push(e)},function(e){for(var t=0;t<e.length;t++)h.push(e[t])}),h.push(0),!0},this.finish=function(){return(n||(n=!0,function(){h.push(71),h.push(73),h.push(70),h.push(56),h.push(57),h.push(97),h.push(255&e),h.push(e>>8&255),h.push(255&t),h.push(t>>8&255),h.push(240),h.push(0),h.push(0)}(),0!==_&&h.push.apply(h,E())),a)||(a=!0,h.push(59)),new Uint8Array(h)},this.setQuality=function(e){e<1&&(e=1),p=e},this.setSize=function(t,n){e=t,0<n&&(0)},this.analyzePixels=function(e){w=e,m=new Uint8Array(3*e.length/4|0);for(var t,n=0,r=0;r<e.length;r+=4)m[n++]=e[r],m[n++]=e[r+1],m[n++]=e[r+2]}};onmessage=function(e){var t,n,r,o=e.data,a=o.width,i=o.height,s=o.delay,u=o.quality,c=o.repeat,l=o.transparent,f=o.canTransfer,d=[];for(n=0;n<o.frames.length;n++)r=o.frames[n],d.push(r.data);t=function(){for(var e=new GIFEncoder(a,i),t=0;t<d.length;t++)e.setQuality(u),e.setDelay(s),e.setRepeat(c),null!==l&&e.setTransparent(l),e.analyzePixels(d[t]),e.addFrame();return e.finish()}(),postMessage({type:"gif",data:t},f?[t.buffer]:[])}})();`;

        const blob = new Blob([workerCode], { type: 'application/javascript' });
        this.workerBlobUrl = URL.createObjectURL(blob);
        return this.workerBlobUrl;
    }

    /**
     * Generate a GIF from carousel state
     * @param {Object} state - Carousel state containing images and options
     * @param {number} fps - Frames per second
     * @param {Function} onProgress - Progress callback (0-1)
     * @param {Function} onComplete - Complete callback with blob
     * @param {Function} onError - Error callback
     */
    async generate(state, fps, onProgress, onComplete, onError) {
        const { images, options } = state;
        
        if (images.length < 2) {
            onError(new Error('Need at least 2 images to create a GIF'));
            return;
        }

        this.isGenerating = true;
        this.onProgress = onProgress;
        this.onComplete = onComplete;
        this.onError = onError;
        this.fps = fps || 15;

        try {
            // Create GIF instance
            this.gif = new GIF({
                workers: 2,
                quality: 10,
                width: options.width,
                height: options.height,
                workerScript: 'lib/gif.worker.js'
            });

            // Set up event handlers
            this.gif.on('progress', (p) => {
                // Progress is divided: 50% for rendering, 50% for encoding
                const encodingProgress = 0.5 + (p * 0.5);
                this.onProgress(encodingProgress);
            });

            this.gif.on('finished', (blob) => {
                this.isGenerating = false;
                this.onComplete(blob);
            });

            // Render all frames
            await this.renderFrames(images, options);

            // Start rendering
            this.gif.render();

        } catch (error) {
            this.isGenerating = false;
            this.onError(error);
        }
    }

    /**
     * Render all animation frames
     * @param {Array} images - Array of image objects
     * @param {Object} options - Animation options
     */
    async renderFrames(images, options) {
        const { width, height, direction, effect, frameDuration, transitionDuration } = options;
        
        // Create a temporary canvas for rendering frames
        const frameCanvas = document.createElement('canvas');
        frameCanvas.width = width;
        frameCanvas.height = height;
        const ctx = frameCanvas.getContext('2d');

        // Use the FPS setting passed to generate()
        const fps = this.fps;
        const holdFrames = Math.max(1, Math.round((frameDuration / 1000) * fps));
        const transitionFrames = Math.max(1, Math.round((transitionDuration / 1000) * fps));
        const frameDelay = Math.round(1000 / fps);

        const totalImages = images.length;
        const framesPerImage = holdFrames + transitionFrames;
        const totalFrames = totalImages * framesPerImage;
        let currentFrame = 0;

        // For each image
        for (let i = 0; i < totalImages; i++) {
            const currentImage = images[i];
            const nextImage = images[(i + 1) % totalImages];

            // Add hold frames (showing current image)
            for (let f = 0; f < holdFrames; f++) {
                ctx.fillStyle = '#000';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(currentImage.canvas, 0, 0, width, height);
                
                this.gif.addFrame(ctx, { copy: true, delay: frameDelay });
                currentFrame++;
                this.onProgress((currentFrame / totalFrames) * 0.5);
            }

            // Add transition frames
            for (let f = 0; f < transitionFrames; f++) {
                const progress = transitionFrames > 1 ? f / (transitionFrames - 1) : 1;
                const easedProgress = Utils.easeInOut(progress);

                ctx.fillStyle = '#000';
                ctx.fillRect(0, 0, width, height);

                this.renderTransitionFrame(
                    ctx, 
                    currentImage.canvas, 
                    nextImage.canvas, 
                    easedProgress, 
                    effect, 
                    direction,
                    width,
                    height
                );

                this.gif.addFrame(ctx, { copy: true, delay: frameDelay });
                currentFrame++;
                this.onProgress((currentFrame / totalFrames) * 0.5);
            }
        }
    }

    /**
     * Render a single transition frame
     */
    renderTransitionFrame(ctx, current, next, progress, effect, direction, width, height) {
        switch (effect) {
            case 'slide':
                this.renderSlide(ctx, current, next, progress, direction, width, height);
                break;
            case 'fade':
                this.renderFade(ctx, current, next, progress, width, height);
                break;
            case 'zoom':
                this.renderZoom(ctx, current, next, progress, width, height);
                break;
            case 'push':
                this.renderPush(ctx, current, next, progress, direction, width, height);
                break;
            case 'none':
            default:
                ctx.drawImage(progress < 0.5 ? current : next, 0, 0, width, height);
                break;
        }
    }

    /**
     * Slide transition
     */
    renderSlide(ctx, current, next, progress, direction, width, height) {
        let currentX = 0, currentY = 0;
        let nextX = 0, nextY = 0;

        switch (direction) {
            case 'left-right':
                currentX = progress * width;
                nextX = -width + progress * width;
                break;
            case 'right-left':
                currentX = -progress * width;
                nextX = width - progress * width;
                break;
            case 'top-bottom':
                currentY = progress * height;
                nextY = -height + progress * height;
                break;
            case 'bottom-top':
                currentY = -progress * height;
                nextY = height - progress * height;
                break;
            case 'diagonal-tl':
                currentX = progress * width;
                currentY = progress * height;
                nextX = -width + progress * width;
                nextY = -height + progress * height;
                break;
            case 'diagonal-tr':
                currentX = -progress * width;
                currentY = progress * height;
                nextX = width - progress * width;
                nextY = -height + progress * height;
                break;
        }

        ctx.drawImage(current, currentX, currentY, width, height);
        ctx.drawImage(next, nextX, nextY, width, height);
    }

    /**
     * Fade transition
     */
    renderFade(ctx, current, next, progress, width, height) {
        ctx.globalAlpha = 1;
        ctx.drawImage(current, 0, 0, width, height);
        ctx.globalAlpha = progress;
        ctx.drawImage(next, 0, 0, width, height);
        ctx.globalAlpha = 1;
    }

    /**
     * Zoom transition
     */
    renderZoom(ctx, current, next, progress, width, height) {
        // Current zooms and fades out
        const currentScale = 1 + progress * 0.3;
        const currentAlpha = 1 - progress;

        ctx.save();
        ctx.globalAlpha = currentAlpha;
        ctx.translate(width / 2, height / 2);
        ctx.scale(currentScale, currentScale);
        ctx.translate(-width / 2, -height / 2);
        ctx.drawImage(current, 0, 0, width, height);
        ctx.restore();

        // Next zooms in
        const nextScale = 0.7 + progress * 0.3;
        const nextAlpha = progress;

        ctx.save();
        ctx.globalAlpha = nextAlpha;
        ctx.translate(width / 2, height / 2);
        ctx.scale(nextScale, nextScale);
        ctx.translate(-width / 2, -height / 2);
        ctx.drawImage(next, 0, 0, width, height);
        ctx.restore();
    }

    /**
     * Push transition
     */
    renderPush(ctx, current, next, progress, direction, width, height) {
        let currentX = 0, currentY = 0;
        let nextX = 0, nextY = 0;

        switch (direction) {
            case 'left-right':
                currentX = progress * width;
                nextX = -width + progress * width;
                break;
            case 'right-left':
                currentX = -progress * width;
                nextX = width - progress * width;
                break;
            case 'top-bottom':
                currentY = progress * height;
                nextY = -height + progress * height;
                break;
            case 'bottom-top':
                currentY = -progress * height;
                nextY = height - progress * height;
                break;
            case 'diagonal-tl':
                currentX = progress * width;
                currentY = progress * height;
                nextX = -width + progress * width;
                nextY = -height + progress * height;
                break;
            case 'diagonal-tr':
                currentX = -progress * width;
                currentY = progress * height;
                nextX = width - progress * width;
                nextY = -height + progress * height;
                break;
        }

        const currentScale = 1 - progress * 0.1;

        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.scale(currentScale, currentScale);
        ctx.translate(-width / 2, -height / 2);
        ctx.drawImage(current, currentX / currentScale, currentY / currentScale, width, height);
        ctx.restore();

        ctx.drawImage(next, nextX, nextY, width, height);
    }

    /**
     * Cancel current generation
     */
    cancel() {
        if (this.gif && this.isGenerating) {
            this.gif.abort();
            this.isGenerating = false;
        }
    }

    /**
     * Download a blob as a file
     * @param {Blob} blob - The blob to download
     * @param {string} filename - The filename
     */
    static download(blob, filename = 'karusel-animation.gif') {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}

// Export for use in other modules
window.GifGenerator = GifGenerator;

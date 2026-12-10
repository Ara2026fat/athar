import cv2,numpy as np,sys
def rm(src,dst,rois):
    im=cv2.imread(src);m=np.zeros(im.shape[:2],'uint8')
    for x0,y0,x1,y1 in rois:
        sub=im[y0:y1,x0:x1].astype(int);b,g,r=sub[:,:,0],sub[:,:,1],sub[:,:,2]
        gold=((r>110)&(r-b>20)&(g>80)).astype('uint8')
        m[y0:y1,x0:x1]|=gold
    m=cv2.dilate(m,np.ones((21,21),'uint8'))
    out=cv2.inpaint(im,m,14,cv2.INPAINT_TELEA)
    cv2.imwrite(dst,out);return m.sum()//255
B='books/a1/'
print(rm(B+'cover_v2.png','cover_v2_nocres.png',[(2820,1425,2950,1514),(3240,945,3355,1018)]))
print(rm(B+'openers/o3.png','o3_nocres.png',[(1965,455,2105,575)]))
from PIL import Image
a=Image.open('cover_v2_nocres.png').convert('RGB');a.resize((1024,1024)).save('cover_nocres_s.jpg',quality=88)
a.crop((2700,880,3500,1600)).resize((600,540)).save('c_nocres_crop.jpg',quality=90)
b=Image.open('o3_nocres.png').convert('RGB');b.crop((1500,350,2500,1150)).resize((750,600)).save('o3_nocres_crop.jpg',quality=90)

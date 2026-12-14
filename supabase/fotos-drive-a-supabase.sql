-- Pasa las fotos viejas de Drive a las copias ya subidas al bucket "fotos" (drive-<id>.jpg).
-- Solo cambia las vías que todavía tienen la misma foto de Drive; se puede correr más de una vez.
begin;
update vias set foto = 'fotos/drive-b2520de1.jpg' where id = 'b2520de1' and foto = '1wOypaNbLG_u_z_rDvGevjD0wQkIDLLBP';
update vias set foto = 'fotos/drive-66ab2d0f.jpg' where id = '66ab2d0f' and foto = '1mmyfVsxYfRw3gwHUKpV36-URQu7kRTZf';
update vias set foto = 'fotos/drive-12c4522e.jpg' where id = '12c4522e' and foto = '1cKToUtYvHIvN_TqQvgLRzgyIHgl3mZtr';
update vias set foto = 'fotos/drive-403da88a.jpg' where id = '403da88a' and foto = '1Lkt-k5N6W0MZ9ilnYo7NhuBUr45Oh7Og';
update vias set foto = 'fotos/drive-776824c2.jpg' where id = '776824c2' and foto = '1AUpvqzZ2kIY_37eybuJS3G9wbypqVJH3';
update vias set foto = 'fotos/drive-ad69026c.jpg' where id = 'ad69026c' and foto = '1MGuxpLSz22SD_gm8KV-eOt1NnsVIR_1H';
update vias set foto = 'fotos/drive-f66c8846.jpg' where id = 'f66c8846' and foto = '1NUmz_-TqD6RsNDqmm75foDUGLB3WAWvg';
update vias set foto = 'fotos/drive-ba6020c1.jpg' where id = 'ba6020c1' and foto = '1fDm-QZgejZNFCJtYXf3acEMzJRonwnPv';
update vias set foto = 'fotos/drive-b76ecd17.jpg' where id = 'b76ecd17' and foto = '1pAwrj1V4RFTcHaDToQqZx9H6fFsxR8yx';
update vias set foto = 'fotos/drive-01bc6239.jpg' where id = '01bc6239' and foto = '1sqtVUYVHWQn64tEFd91XXLdjH76HT2iH';
update vias set foto = 'fotos/drive-437044e8.jpg' where id = '437044e8' and foto = '15ukNBRILNk8a_5l_mWukyzJgNG_hJedz';
update vias set foto = 'fotos/drive-7a1605cd.jpg' where id = '7a1605cd' and foto = '1VkDhx8rJiXWR6sdPB0zXxqQcWpDJ4c14';
update vias set foto = 'fotos/drive-b207ecbb.jpg' where id = 'b207ecbb' and foto = '1GY-f7IuflLjo-EIi3sSJZhrQm29tryMP';
update vias set foto = 'fotos/drive-8a92ab6a.jpg' where id = '8a92ab6a' and foto = '1cGRPmC4uRWjgR7ekcIUXFbhxJiO_vHKX';
update vias set foto = 'fotos/drive-56675c62.jpg' where id = '56675c62' and foto = '140nc8AOgYNNzQ6Y2kB5Ldec8ExdGplNR';
update vias set foto = 'fotos/drive-901e33af.jpg' where id = '901e33af' and foto = '1DJPqwIocZ-uhzIxz-P_MsTxNhjNQ2hAu';
update vias set foto = 'fotos/drive-f0ae0b13.jpg' where id = 'f0ae0b13' and foto = '1REg9dziLBZN4IMQOrMr8ftbGoIm6-Zlr';
commit;
select count(*) filter (where foto like 'fotos/%') as en_supabase, count(*) filter (where foto <> '' and foto not like 'fotos/%') as en_drive from vias;

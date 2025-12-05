export class User{
	constructor(
		public shcus_id: Number,
		public shcus_nombre: string,
		public shcus_contrasena: string,
        public shcus_estado: string,
        public shcus_user: Number,
        public shcus_usuario_crea: Number,
        public shcus_usuario_mod: Number,
		public shcpf_id: Number,
		public shcti_id: Number,
		public gettoken: string,
		public shcus_correo: string
	){}
}
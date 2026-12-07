package io.github.paulsbaby.pageview.writer;

import org.springframework.boot.SpringApplication;

public class TestPageviewWriterApplication {

	public static void main(String[] args) {
		SpringApplication.from(PageviewWriterApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}

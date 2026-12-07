package io.github.paulsbaby.pageview.stats;

import org.springframework.boot.SpringApplication;

public class TestPageviewStatsApplication {

	public static void main(String[] args) {
		SpringApplication.from(PageviewStatsApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
